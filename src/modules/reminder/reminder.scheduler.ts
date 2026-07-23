// src/modules/reminder/reminder.scheduler.ts
import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ReminderService } from './reminder.service';
import { Logger } from '../../common/logger/logger.service';

@Injectable()
export class ReminderScheduler {
  constructor(
    private reminderService: ReminderService,
    private logger: Logger,
  ) {}

  @Cron(CronExpression.EVERY_30_SECONDS)
  async handleReminders() {
    this.logger.debug('Checking for pending reminders...');
    await this.reminderService.processPendingReminders();
  }
}