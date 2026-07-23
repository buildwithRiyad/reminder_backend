// src/modules/notification/notification.service.ts

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

import { Reminder } from '../reminder/entities/reminder.entity';
import { Logger } from '../../common/logger/logger.service';

@Injectable()
export class NotificationService {
  private readonly transporter: nodemailer.Transporter;

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: Logger,
  ) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('MAIL_HOST')!,
      port: this.configService.get<number>('MAIL_PORT')!,
      secure: false,
      auth: {
        user: this.configService.get<string>('MAIL_USER')!,
        pass: this.configService.get<string>('MAIL_PASS')!,
      },
    });
  }

  async sendReminder(reminder: Reminder): Promise<void> {
    const user = reminder.user;

    if (!user?.email) {
      this.logger.warn(`Reminder ${reminder.id} has no user email`);
      return;
    }

    const mailOptions = {
      from: this.configService.get<string>('MAIL_FROM')!,
      to: user.email,
      subject: `Reminder: ${reminder.title}`,
      text: `
Reminder: ${reminder.title}
Description: ${reminder.description || 'No description'}
Scheduled at: ${reminder.scheduledAt}
      `,
      html: `
<h3>Reminder: ${reminder.title}</h3>
<p>${reminder.description || 'No description'}</p>
<p><strong>Scheduled at:</strong> ${reminder.scheduledAt}</p>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);

      this.logger.log(
        `Reminder email sent to ${user.email} for reminder ${reminder.id}`,
      );
    } catch (error) {
      if (error instanceof Error) {
        this.logger.error(
          `Email sending failed for reminder ${reminder.id}`,
          error.stack,
        );
      }

      throw error;
    }
  }
}