import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Throttle } from '@nestjs/throttler';
import { AiService } from './ai.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SuggestHabitsDto } from './dto/suggest-habits.dto';
import { RecoveryPlanDto } from './dto/recovery-plan.dto';
import { ChatAnalysisDto } from './dto/chat-analysis.dto';
import { User } from '../auth/schemas/user.schema';

@Controller('ai')
@UseGuards(AuthGuard('jwt'))
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('weekly-report')
  @Throttle({ default: { limit: 3, ttl: 60 * 60 * 1000 } })
  weeklyReport(@CurrentUser() user: User) {
    return this.aiService.weeklyReport(String(user._id));
  }

  @Post('suggest-habits')
  @Throttle({ default: { limit: 5, ttl: 60 * 60 * 1000 } })
  suggestHabits(@CurrentUser() user: User, @Body() dto: SuggestHabitsDto) {
    return this.aiService.suggestHabits(String(user._id), dto);
  }

  @Post('recovery-plan')
  @Throttle({ default: { limit: 5, ttl: 60 * 60 * 1000 } })
  recoveryPlan(@CurrentUser() user: User, @Body() dto: RecoveryPlanDto) {
    return this.aiService.recoveryPlan(String(user._id), dto.habitId);
  }

  @Post('chat')
  @Throttle({ default: { limit: 10, ttl: 10 * 60 * 1000 } })
  chatAnalysis(@CurrentUser() user: User, @Body() dto: ChatAnalysisDto) {
    return this.aiService.chatAnalysis(String(user._id), dto.question);
  }

  @Get('morning')
  @Throttle({ default: { limit: 3, ttl: 60 * 60 * 1000 } })
  morningMotivation(@CurrentUser() user: User) {
    return this.aiService.morningMotivation(String(user._id));
  }
}
