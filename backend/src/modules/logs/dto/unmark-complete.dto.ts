import { IsString, IsOptional } from 'class-validator';

export class UnmarkCompleteDto {
  @IsString()
  habitId: string;

  @IsString()
  @IsOptional()
  date?: string;
}
