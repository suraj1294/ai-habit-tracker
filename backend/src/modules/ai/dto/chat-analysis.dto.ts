import { IsString } from 'class-validator';

export class ChatAnalysisDto {
  @IsString()
  question: string;
}
