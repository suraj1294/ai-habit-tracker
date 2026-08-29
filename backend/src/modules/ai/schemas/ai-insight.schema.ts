import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AIInsightDocument = AIInsight & Document;

@Schema({ timestamps: true })
export class AIInsight {
  _id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({
    type: String,
    enum: ['weekly', 'suggestion', 'recovery', 'chat', 'morning'],
    required: true,
  })
  type: string;

  @Prop({ required: true })
  content: string;

  @Prop({ type: Object, default: {} })
  meta: Record<string, unknown>;

  @Prop({ default: Date.now })
  generatedAt: Date;

  createdAt: Date;
  updatedAt: Date;
}

export const AIInsightSchema = SchemaFactory.createForClass(AIInsight);
