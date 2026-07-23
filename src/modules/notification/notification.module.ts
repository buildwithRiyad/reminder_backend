// src/modules/notification/notification.module.ts (updated)
import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
// LoggerModule is global, so no need to import, but if you prefer explicit:
// import { LoggerModule } from '../../common/logger/logger.module';

@Module({
  // imports: [LoggerModule], // optional since it's global
  providers: [NotificationService],
  exports: [NotificationService],
})
export class NotificationModule {}