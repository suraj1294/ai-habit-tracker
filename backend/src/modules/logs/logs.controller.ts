import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { LogsService } from './logs.service';
import { MarkCompleteDto } from './dto/mark-complete.dto';
import { UnmarkCompleteDto } from './dto/unmark-complete.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../auth/schemas/user.schema';

@Controller('logs')
@UseGuards(AuthGuard('jwt'))
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  markComplete(@CurrentUser() user: User, @Body() dto: MarkCompleteDto) {
    return this.logsService.markComplete(String(user._id), dto);
  }

  @Delete()
  unmarkComplete(@CurrentUser() user: User, @Body() dto: UnmarkCompleteDto) {
    return this.logsService.unmarkComplete(String(user._id), dto);
  }

  @Get('today')
  getToday(@CurrentUser() user: User) {
    return this.logsService.getToday(String(user._id));
  }

  @Get('range')
  getRange(
    @CurrentUser() user: User,
    @Query('start') start: string,
    @Query('end') end: string,
  ) {
    return this.logsService.getRange(String(user._id), start, end);
  }

  @Get('heatmap')
  getHeatmap(@CurrentUser() user: User) {
    return this.logsService.getHeatmap(String(user._id));
  }

  @Get('stats')
  getAllStats(@CurrentUser() user: User) {
    return this.logsService.getAllStats(String(user._id));
  }

  @Get('stats/:habitId')
  getHabitStats(@CurrentUser() user: User, @Param('habitId') habitId: string) {
    return this.logsService.getHabitStats(String(user._id), habitId);
  }
}
