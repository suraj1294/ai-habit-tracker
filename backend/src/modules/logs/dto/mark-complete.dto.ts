import { IsString, IsOptional } from 'class-validator';

export class MarkCompleteDto {
  @IsString()
  habitId: string;

  @IsString()
  @IsOptional()
  date?: string;
}
