// src/modules/reminder/reminder.service.ts

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';

import {
  Reminder,
  ReminderStatus,
} from './entities/reminder.entity';
import { CreateReminderDto } from './dto/create-reminder.dto';
import { UpdateReminderDto } from './dto/update-reminder.dto';
import { NotificationService } from '../notification/notification.service';
import { Logger } from '../../common/logger/logger.service';

@Injectable()
export class ReminderService {
  constructor(
    @InjectRepository(Reminder)
    private readonly reminderRepository: Repository<Reminder>,
    private readonly notificationService: NotificationService,
    private readonly logger: Logger,
  ) {}

  async create(
    userId: number,
    createDto: CreateReminderDto,
  ): Promise<Reminder> {
    const scheduledAt = new Date(createDto.scheduledAt);

    if (scheduledAt <= new Date()) {
      throw new BadRequestException(
        'Scheduled time must be in the future',
      );
    }

    const reminder = this.reminderRepository.create({
      ...createDto,
      scheduledAt,
      userId,
      status: ReminderStatus.PENDING,
    });

    return this.reminderRepository.save(reminder);
  }

  async findAll(
    userId: number,
    status?: string,
  ): Promise<Reminder[]> {
    const query = this.reminderRepository
      .createQueryBuilder('reminder')
      .where('reminder.userId = :userId', { userId });

    if (status) {
      if (
        Object.values(ReminderStatus).includes(
          status as ReminderStatus,
        )
      ) {
        query.andWhere('reminder.status = :status', {
          status,
        });
      } else {
        throw new BadRequestException('Invalid status');
      }
    }

    return query
      .orderBy('reminder.scheduledAt', 'ASC')
      .getMany();
  }

  async findOne(
    userId: number,
    id: number,
  ): Promise<Reminder> {
    const reminder = await this.reminderRepository.findOne({
      where: {
        id,
        userId,
      },
    });

    if (!reminder) {
      throw new NotFoundException('Reminder not found');
    }

    return reminder;
  }

  async update(
    userId: number,
    id: number,
    updateDto: UpdateReminderDto,
  ): Promise<Reminder> {
    const reminder = await this.findOne(userId, id);

    if (reminder.status === ReminderStatus.SENT) {
      throw new BadRequestException(
        'Cannot update a sent reminder',
      );
    }

    if (updateDto.scheduledAt) {
      const newDate = new Date(updateDto.scheduledAt);

      if (newDate <= new Date()) {
        throw new BadRequestException(
          'Scheduled time must be in the future',
        );
      }

      reminder.scheduledAt = newDate;
    }

    if (updateDto.title) {
      reminder.title = updateDto.title;
    }

    if (updateDto.description !== undefined) {
      reminder.description = updateDto.description;
    }

    return this.reminderRepository.save(reminder);
  }

  async remove(
    userId: number,
    id: number,
  ): Promise<void> {
    const reminder = await this.findOne(userId, id);

    await this.reminderRepository.remove(reminder);
  }

  async getPendingReminders(): Promise<Reminder[]> {
    const now = new Date();
    const oneMinuteAgo = new Date(now.getTime() - 60_000);

    return this.reminderRepository.find({
      where: {
        status: ReminderStatus.PENDING,
        scheduledAt: Between(oneMinuteAgo, now),
      },
      relations: ['user'],
    });
  }

  async markSent(reminder: Reminder): Promise<void> {
    reminder.status = ReminderStatus.SENT;
    reminder.sentAt = new Date();

    await this.reminderRepository.save(reminder);
  }

  async markFailed(reminder: Reminder): Promise<void> {
    reminder.status = ReminderStatus.FAILED;

    await this.reminderRepository.save(reminder);
  }

  async processPendingReminders(): Promise<void> {
    const reminders = await this.getPendingReminders();

    for (const reminder of reminders) {
      try {
        await this.notificationService.sendReminder(reminder);
        await this.markSent(reminder);

        this.logger.log(
          `Reminder ${reminder.id} sent to user ${reminder.userId}`,
        );
      } catch (error) {
        await this.markFailed(reminder);

        if (error instanceof Error) {
          this.logger.error(
            `Failed to send reminder ${reminder.id}`,
            error.stack,
          );
        } else {
          this.logger.error(
            `Failed to send reminder ${reminder.id}`,
            String(error),
          );
        }
      }
    }
  }
}