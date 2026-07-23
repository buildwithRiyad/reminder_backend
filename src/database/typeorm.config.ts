// src/database/typeorm.config.ts

import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';

config();

const configService = new ConfigService();

export default new DataSource({
  type: 'postgres',

  host: configService.get<string>('DB_HOST') ?? 'localhost',
  port: Number(configService.get<string>('DB_PORT') ?? '5432'),
  username: configService.get<string>('DB_USER') ?? 'postgres',
  password: configService.get<string>('DB_PASSWORD') ?? '1234',
  database: configService.get<string>('DB_NAME') ?? 'smart_reminder_db',

  entities: ['src/**/*.entity{.ts,.js}'],
  migrations: ['src/database/migrations/*{.ts,.js}'],

  synchronize: false,
  logging: true,
});