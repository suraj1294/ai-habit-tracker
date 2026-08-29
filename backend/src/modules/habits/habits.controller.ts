import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { HabitsService } from './habits.service';
import { CreateHabitDto } from './dto/create-habit.dto';
import { UpdateHabitDto } from './dto/update-habit.dto';
import { ReorderHabitsDto } from './dto/reorder-habits.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../auth/schemas/user.schema';

@Controller('habits')
@UseGuards(AuthGuard('jwt'))
export class HabitsController {
  constructor(private readonly habitsService: HabitsService) {}

  @Get()
  findAll(@CurrentUser() user: User, @Query('includeArchived') includeArchived?: string) {
    return this.habitsService.findAll(String(user._id), includeArchived);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@CurrentUser() user: User, @Body() dto: CreateHabitDto) {
    return this.habitsService.create(String(user._id), dto);
  }

  @Put('reorder')
  reorder(@CurrentUser() user: User, @Body() dto: ReorderHabitsDto) {
    return this.habitsService.reorder(String(user._id), dto);
  }

  @Put(':id')
  update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateHabitDto,
  ) {
    return this.habitsService.update(String(user._id), id, dto);
  }

  @Delete(':id')
  delete(@CurrentUser() user: User, @Param('id') id: string) {
    return this.habitsService.delete(String(user._id), id);
  }

  @Put(':id/archive')
  archive(@CurrentUser() user: User, @Param('id') id: string) {
    return this.habitsService.archive(String(user._id), id);
  }
}
