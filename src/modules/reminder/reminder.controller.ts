// src/modules/reminder/reminder.controller.ts
import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ReminderService } from './reminder.service';
import { CreateReminderDto } from './dto/create-reminder.dto';
import { UpdateReminderDto } from './dto/update-reminder.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/user.decorator';
import { User } from '../user/entities/user.entity';
import { Reminder } from './entities/reminder.entity';

@ApiTags('Reminders')
@Controller('reminders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReminderController {
  constructor(private readonly reminderService: ReminderService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new reminder' })
  @ApiResponse({ status: 201, type: Reminder })
  create(@CurrentUser() user: User, @Body() createDto: CreateReminderDto) {
    return this.reminderService.create(user.id, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all reminders for current user' })
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'sent', 'failed', 'cancelled'] })
  @ApiResponse({ status: 200, type: [Reminder] })
  findAll(@CurrentUser() user: User, @Query('status') status?: string) {
    return this.reminderService.findAll(user.id, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a reminder by ID' })
  @ApiResponse({ status: 200, type: Reminder })
  @ApiResponse({ status: 404, description: 'Not found' })
  findOne(@CurrentUser() user: User, @Param('id') id: number) {
    return this.reminderService.findOne(user.id, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a reminder' })
  @ApiResponse({ status: 200, type: Reminder })
  update(
    @CurrentUser() user: User,
    @Param('id') id: number,
    @Body() updateDto: UpdateReminderDto,
  ) {
    return this.reminderService.update(user.id, id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a reminder' })
  @ApiResponse({ status: 204, description: 'Reminder deleted' })
  async remove(@CurrentUser() user: User, @Param('id') id: number) {
    await this.reminderService.remove(user.id, id);
    return { statusCode: 204 };
  }
}