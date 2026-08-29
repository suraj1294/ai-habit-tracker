import { IsString } from 'class-validator';

export class RecoveryPlanDto {
  @IsString()
  habitId: string;
}
