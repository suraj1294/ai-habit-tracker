import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Habit } from './schemas/habit.schema';
import { CreateHabitDto } from './dto/create-habit.dto';
import { UpdateHabitDto } from './dto/update-habit.dto';
import { ReorderHabitsDto } from './dto/reorder-habits.dto';
import { HabitLog } from '../logs/schemas/habit-log.schema';

@Injectable()
export class HabitsService {
  constructor(
    @InjectModel(Habit.name) private habitModel: Model<Habit>,
    @InjectModel(HabitLog.name) private habitLogModel: Model<HabitLog>,
  ) {}

  async findAll(userId: string, includeArchived?: string) {
    const filter: Record<string, unknown> = { userId: new Types.ObjectId(userId) };
    if (includeArchived !== 'true') filter.isArchived = false;
    return this.habitModel.find(filter).sort({ order: 1, createdAt: 1 }).exec();
  }

  async create(userId: string, dto: CreateHabitDto) {
    const count = await this.habitModel.countDocuments({
      userId: new Types.ObjectId(userId),
    });
    return this.habitModel.create({
      userId: new Types.ObjectId(userId),
      ...dto,
      order: count,
    });
  }

  async update(userId: string, habitId: string, dto: UpdateHabitDto) {
    const habit = await this.habitModel.findOne({
      _id: habitId,
      userId: new Types.ObjectId(userId),
    });
    if (!habit) throw new NotFoundException('Habit not found');

    const fields: (keyof UpdateHabitDto)[] = [
      'name', 'description', 'category', 'frequency',
      'targetDays', 'color', 'icon',
    ];
    for (const f of fields) {
      if (dto[f] !== undefined) {
        (habit as any)[f] = dto[f];
      }
    }
    if ((dto as any).order !== undefined) {
      (habit as any).order = (dto as any).order;
    }
    return habit.save();
  }

  async delete(userId: string, habitId: string) {
    const habit = await this.habitModel.findOneAndDelete({
      _id: habitId,
      userId: new Types.ObjectId(userId),
    });
    if (!habit) throw new NotFoundException('Habit not found');
    await this.habitLogModel.deleteMany({
      habitId: habit._id,
      userId: new Types.ObjectId(userId),
    });
    return { message: 'Habit deleted' };
  }

  async archive(userId: string, habitId: string) {
    const habit = await this.habitModel.findOne({
      _id: habitId,
      userId: new Types.ObjectId(userId),
    });
    if (!habit) throw new NotFoundException('Habit not found');
    habit.isArchived = !habit.isArchived;
    return habit.save();
  }

  async reorder(userId: string, dto: ReorderHabitsDto) {
    const promises = dto.order.map((id, idx) =>
      this.habitModel.updateOne(
        { _id: id, userId: new Types.ObjectId(userId) },
        { $set: { order: idx } },
      ),
    );
    await Promise.all(promises);
    return { message: 'Reordered' };
  }
}
