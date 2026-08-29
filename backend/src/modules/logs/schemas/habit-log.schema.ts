import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type HabitLogDocument = HabitLog & Document;

@Schema({ timestamps: true })
export class HabitLog {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Habit', required: true, index: true })
  habitId: Types.ObjectId;

  @Prop({ required: true })
  completedDate: string;

  @Prop({ default: '' })
  notes: string;

  createdAt: Date;
  updatedAt: Date;
}

export const HabitLogSchema = SchemaFactory.createForClass(HabitLog);

HabitLogSchema.index(
  { userId: 1, habitId: 1, completedDate: 1 },
  { unique: true },
);
