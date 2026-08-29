import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { AIInsight, AIInsightSchema } from './schemas/ai-insight.schema';
import { Habit, HabitSchema } from '../habits/schemas/habit.schema';
import { HabitLog, HabitLogSchema } from '../logs/schemas/habit-log.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: AIInsight.name, schema: AIInsightSchema },
      { name: Habit.name, schema: HabitSchema },
      { name: HabitLog.name, schema: HabitLogSchema },
    ]),
  ],
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}
