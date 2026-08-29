import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type HabitDocument = Habit & Document;

export const HABIT_CATEGORIES = [
  'Health',
  'Fitness',
  'Learning',
  'Mindfulness',
  'Productivity',
  'Social',
  'Finance',
  'Creative',
  'Other',
] as const;

@Schema({ timestamps: true })
export class Habit {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ default: '', trim: true })
  description: string;

  @Prop({ enum: HABIT_CATEGORIES, default: 'Other' })
  category: string;

  @Prop({ enum: ['daily', 'weekly'], default: 'daily' })
  frequency: string;

  @Prop({ default: 7, min: 1, max: 7 })
  targetDays: number;

  @Prop({ default: '#6366f1' })
  color: string;

  @Prop({ default: '🎯' })
  icon: string;

  @Prop({ default: false })
  isArchived: boolean;

  @Prop({ default: 0 })
  order: number;

  createdAt: Date;
  updatedAt: Date;
}

export const HabitSchema = SchemaFactory.createForClass(Habit);
