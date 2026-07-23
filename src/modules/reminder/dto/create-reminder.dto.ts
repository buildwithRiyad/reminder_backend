// src/modules/reminder/dto/create-reminder.dto.ts

import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class CreateReminderDto {
  @ApiProperty({
    example: 'Doctor Appointment',
  })
  @IsString()
  @MinLength(2)
  title!: string;

  @ApiProperty({
    example: 'Visit at 5 PM',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: '2026-08-01T17:00:00.000Z',
  })
  @IsDateString()
  scheduledAt!: string;
}