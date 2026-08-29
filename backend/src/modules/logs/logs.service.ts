import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { HabitLog } from './schemas/habit-log.schema';
import { Habit } from '../habits/schemas/habit.schema';
import { MarkCompleteDto } from './dto/mark-complete.dto';
import { UnmarkCompleteDto } from './dto/unmark-complete.dto';
import {
  todayKey,
  last90Days,
  lastNDays,
  calcStreak,
} from '../../common/utils/date-helpers';

export interface HabitStat {
  habitId: Types.ObjectId;
  name: string;
  icon: string;
  color: string;
  category: string;
  completions30d: number;
  currentStreak: number;
  longestStreak: number;
}

@Injectable()
export class LogsService {
  constructor(
    @InjectModel(HabitLog.name) private habitLogModel: Model<HabitLog>,
    @InjectModel(Habit.name) private habitModel: Model<Habit>,
  ) {}

  async markComplete(userId: string, dto: MarkCompleteDto) {
    const date = dto.date || todayKey();
    const habit = await this.habitModel.findOne({
      _id: dto.habitId,
      userId: new Types.ObjectId(userId),
    });
    if (!habit) throw new NotFoundException('Habit not found');

    return this.habitLogModel
      .findOneAndUpdate(
        {
          userId: new Types.ObjectId(userId),
          habitId: new Types.ObjectId(dto.habitId),
          completedDate: date,
        },
        {
          $setOnInsert: {
            userId: new Types.ObjectId(userId),
            habitId: new Types.ObjectId(dto.habitId),
            completedDate: date,
          },
        },
        { upsert: true, new: true },
      )
      .exec();
  }

  async unmarkComplete(userId: string, dto: UnmarkCompleteDto) {
    const date = dto.date || todayKey();
    await this.habitLogModel
      .findOneAndDelete({
        userId: new Types.ObjectId(userId),
        habitId: new Types.ObjectId(dto.habitId),
        completedDate: date,
      })
      .exec();
    return { message: 'Unmarked' };
  }

  async getToday(userId: string) {
    return this.habitLogModel
      .find({ userId: new Types.ObjectId(userId), completedDate: todayKey() })
      .exec();
  }

  async getRange(userId: string, start: string, end: string) {
    return this.habitLogModel
      .find({
        userId: new Types.ObjectId(userId),
        completedDate: { $gte: start, $lte: end },
      })
      .exec();
  }

  async getHeatmap(userId: string) {
    const days = last90Days();
    const logs = await this.habitLogModel
      .find({
        userId: new Types.ObjectId(userId),
        completedDate: { $gte: days[0], $lte: days[days.length - 1] },
      })
      .exec();

    const counts: Record<string, number> = {};
    for (const d of days) counts[d] = 0;
    for (const l of logs) {
      counts[l.completedDate] = (counts[l.completedDate] || 0) + 1;
    }
    return days.map((d) => ({ date: d, count: counts[d] || 0 }));
  }

  async getHabitStats(userId: string, habitId: string) {
    const habit = await this.habitModel.findOne({
      _id: habitId,
      userId: new Types.ObjectId(userId),
    });
    if (!habit) throw new NotFoundException('Habit not found');

    const logs = await this.habitLogModel
      .find({
        userId: new Types.ObjectId(userId),
        habitId: new Types.ObjectId(habitId),
      })
      .sort({ completedDate: -1 })
      .exec();

    const dateKeys = logs.map((l) => l.completedDate);
    const { current, longest } = calcStreak(dateKeys);

    const createdKey = habit.createdAt!.toISOString().slice(0, 10);
    const today = todayKey();
    const start = new Date(createdKey);
    const end = new Date(today);
    const totalDays =
      Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))) + 1;
    const completionRate = Math.round((logs.length / totalDays) * 100);

    const monthly: Record<string, number> = {};
    for (const l of logs) {
      const m = l.completedDate.slice(0, 7);
      monthly[m] = (monthly[m] || 0) + 1;
    }

    return {
      habit,
      totalCompletions: logs.length,
      currentStreak: current,
      longestStreak: longest,
      completionRate,
      monthly,
    };
  }

  async getAllStats(userId: string) {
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

    const perHabit: HabitStat[] = habits.map((h) => {
      const hLogs = logs.filter(
        (l) => String(l.habitId) === String(h._id),
      );
      const keys = hLogs.map((l) => l.completedDate).sort().reverse();
      const { current, longest } = calcStreak(keys);
      return {
        habitId: h._id,
        name: h.name,
        icon: h.icon,
        color: h.color,
        category: h.category,
        completions30d: hLogs.length,
        currentStreak: current,
        longestStreak: longest,
      };
    });

    return { perHabit, days };
  }
}
