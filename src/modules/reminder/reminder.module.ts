// src/modules/reminder/reminder.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reminder } from './entities/reminder.entity';
import { ReminderService } from './reminder.service';
import { ReminderController } from './reminder.controller';
import { ReminderScheduler } from './reminder.scheduler';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [TypeOrmModule.forFeature([Reminder]), NotificationModule],
  providers: [ReminderService, ReminderScheduler],
  controllers: [ReminderController],
  exports: [ReminderService],
})
export class ReminderModule {}