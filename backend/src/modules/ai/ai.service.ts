import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { GeminiService } from '../../common/utils/gemini.service';
import { SYSTEM_PROMPTS } from '../../common/utils/system-prompts';
import { lastNDays, calcStreak, todayKey } from '../../common/utils/date-helpers';
import { Habit } from '../habits/schemas/habit.schema';
import { HabitLog } from '../logs/schemas/habit-log.schema';
import { AIInsight } from './schemas/ai-insight.schema';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    private readonly geminiService: GeminiService,
    @InjectModel(Habit.name) private habitModel: Model<Habit>,
    @InjectModel(HabitLog.name) private habitLogModel: Model<HabitLog>,
    @InjectModel(AIInsight.name) private aiInsightModel: Model<AIInsight>,
  ) {}

  async weeklyReport(userId: string) {
    const habits = await this.habitModel
      .find({ userId: new Types.ObjectId(userId), isArchived: false })
      .exec();
    const days = lastNDays(7);
    const logs = await this.habitLogModel
      .find({
        userId: new Types.ObjectId(userId),
        completedDate: { $gte: days[0], $lte: days[days.length - 1] },
      })
      .exec();

    const perHabit = habits.map((h) => {
      const completed = logs.filter(
        (l) => String(l.habitId) === String(h._id),
      ).length;
      return {
        name: h.name,
        category: h.category,
        frequency: h.frequency,
        completedDays: completed,
        targetDays: h.targetDays,
      };
    });

    if (!perHabit.length) {
      return {
        content:
          "You don't have any active habits yet. Create your first habit to start tracking — I'll generate a weekly report once you have some data.",
      };
    }

    const userMsg = `Here is the user's habit data for the past 7 days (${days[0]} to ${days[6]}):\n\n${perHabit
      .map(
        (h) =>
          `- ${h.name} (${h.category}, ${h.frequency}): completed ${h.completedDays} of the past 7 days, target ${h.targetDays}/week`,
      )
      .join('\n')}\n\nPlease write the personalised weekly report now.`;

    const { content } = await this.geminiService.chatCompletion({
      system: SYSTEM_PROMPTS.weekly,
      user: userMsg,
    });

    await this.aiInsightModel.create({
      userId: new Types.ObjectId(userId),
      type: 'weekly',
      content,
    });

    return { content };
  }

  async suggestHabits(userId: string, dto: { goals?: string; productiveTime?: string; struggles?: string }) {
    const userMsg = `User goals: ${dto.goals || 'not provided'}\nMost productive time: ${dto.productiveTime || 'not provided'}\nPast struggles: ${dto.struggles || 'not provided'}\n\nSuggest 3 personalised habits now. Return JSON only.`;

    const { content } = await this.geminiService.chatCompletion({
      system: SYSTEM_PROMPTS.suggestion,
      user: userMsg,
    });

    let suggestions: unknown[] = [];
    try {
      const parsed = this.geminiService.parseJSON(content);
      suggestions = parsed.suggestions || [];
    } catch {
      suggestions = [];
    }

    if (!suggestions.length) {
      suggestions = [
        {
          name: '10-minute morning walk',
          description: 'Start the day with light movement and fresh air.',
          frequency: 'daily',
          category: 'Fitness',
          icon: '🚶',
          reason: 'Low-friction way to build consistency early in the day.',
        },
        {
          name: 'Read 5 pages',
          description: 'Short daily reading to build a learning routine.',
          frequency: 'daily',
          category: 'Learning',
          icon: '📚',
          reason: 'Compounds into significant knowledge over weeks.',
        },
        {
          name: '2 minutes of mindful breathing',
          description: 'Pause and breathe to reset focus and reduce stress.',
          frequency: 'daily',
          category: 'Mindfulness',
          icon: '🧘',
          reason: 'Tiny anchor habit that fits any schedule.',
        },
      ];
    }

    await this.aiInsightModel.create({
      userId: new Types.ObjectId(userId),
      type: 'suggestion',
      content: JSON.stringify(suggestions),
      meta: dto as Record<string, unknown>,
    });

    return { suggestions };
  }

  async recoveryPlan(userId: string, habitId: string) {
    const habit = await this.habitModel
      .findOne({ _id: habitId, userId: new Types.ObjectId(userId) })
      .exec();
    if (!habit) {
      return { error: 'Habit not found' };
    }

    const logs = await this.habitLogModel
      .find({
        userId: new Types.ObjectId(userId),
        habitId: new Types.ObjectId(habitId),
      })
      .sort({ completedDate: -1 })
      .exec();
    const keys = logs.map((l) => l.completedDate);
    const { current, longest } = calcStreak(keys);

    const userMsg = `Habit: ${habit.name} (${habit.category}).\nDescription: ${habit.description || 'none'}.\nCurrent streak: ${current} days. Longest ever: ${longest} days. The user just broke a streak. Write a warm, actionable 3-day recovery plan.`;
    const { content } = await this.geminiService.chatCompletion({
      system: SYSTEM_PROMPTS.recovery,
      user: userMsg,
    });

    await this.aiInsightModel.create({
      userId: new Types.ObjectId(userId),
      type: 'recovery',
      content,
      meta: { habitId },
    });

    return { content };
  }

  async chatAnalysis(userId: string, question: string) {
    const habits = await this.habitModel
      .find({ userId: new Types.ObjectId(userId), isArchived: false })
      .exec();
    const days = lastNDays(30);
    const logs = await this.habitLogModel
      .find({
        userId: new Types.ObjectId(userId),
        completedDate: { $gte: days[0], $lte: days[days.length - 1] },
      })
      .exec();

    const context = habits
      .map((h) => {
        const hLogs = logs.filter(
          (l) => String(l.habitId) === String(h._id),
        );
        const byDow = [0, 0, 0, 0, 0, 0, 0];
        for (const l of hLogs) {
          const dow = new Date(l.completedDate).getDay();
          byDow[dow] += 1;
        }
        return `${h.name} (${h.category}): ${hLogs.length}/30 in last 30 days, by weekday [Sun,Mon,Tue,Wed,Thu,Fri,Sat]=${JSON.stringify(byDow)}`;
      })
      .join('\n');

    const userMsg = `User question: "${question}"\n\nUser data (last 30 days):\n${context}\n\nAnswer now.`;
    const { content } = await this.geminiService.chatCompletion({
      system: SYSTEM_PROMPTS.chat,
      user: userMsg,
    });

    await this.aiInsightModel.create({
      userId: new Types.ObjectId(userId),
      type: 'chat',
      content,
      meta: { question },
    });

    return { content };
  }

  async morningMotivation(userId: string) {
    const habits = await this.habitModel
      .find({ userId: new Types.ObjectId(userId), isArchived: false })
      .exec();

    if (!habits.length) {
      return {
        content:
          'Good morning! Add your first habit today and let\'s get the momentum started.',
      };
    }

    const days = lastNDays(30);
    const logs = await this.habitLogModel
      .find({
        userId: new Types.ObjectId(userId),
        completedDate: { $gte: days[0], $lte: days[days.length - 1] },
      })
      .exec();

    const ctx = habits
      .map((h) => {
        const hLogs = logs
          .filter((l) => String(l.habitId) === String(h._id))
          .map((l) => l.completedDate)
          .sort()
          .reverse();
        const { current } = calcStreak(hLogs);
        return `${h.name}: current streak ${current}`;
      })
      .join('\n');

    const today = todayKey();
    const todayLogs = logs.filter((l) => l.completedDate === today);
    const done = todayLogs.length;
    const total = habits.length;

    const userMsg = `Today's habits and streaks:\n${ctx}\n\nDone today: ${done}/${total}. Write the morning message now.`;
    const { content } = await this.geminiService.chatCompletion({
      system: SYSTEM_PROMPTS.morning,
      user: userMsg,
      temperature: 0.8,
    });

    await this.aiInsightModel.create({
      userId: new Types.ObjectId(userId),
      type: 'morning',
      content,
    });

    return { content };
  }
}
