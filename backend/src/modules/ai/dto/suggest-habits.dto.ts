import { IsString, IsOptional } from 'class-validator';

export class SuggestHabitsDto {
  @IsString()
  @IsOptional()
  goals?: string;

  @IsString()
  @IsOptional()
  productiveTime?: string;

  @IsString()
  @IsOptional()
  struggles?: string;
}
