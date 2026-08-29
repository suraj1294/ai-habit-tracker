import {
  IsString,
  IsOptional,
  IsNumber,
  IsIn,
  Min,
  Max,
} from 'class-validator';
import { HABIT_CATEGORIES } from '../schemas/habit.schema';

export class CreateHabitDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  @IsIn(HABIT_CATEGORIES as unknown as string[])
  category?: string;

  @IsString()
  @IsOptional()
  @IsIn(['daily', 'weekly'])
  frequency?: string;

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(7)
  targetDays?: number;

  @IsString()
  @IsOptional()
  color?: string;

  @IsString()
  @IsOptional()
  icon?: string;
}
