import { Module, forwardRef } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationController } from './notification.controller';
import { WhatsAppProvider } from './providers/whatsapp.provider';
import { NotificationManager } from './notification.manager';
import { NotificationLogService } from './notification-log.service';
import { NotificationListener } from './notification.listener';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [forwardRef(() => AuthModule)],
  controllers: [NotificationController],
  providers: [
    NotificationService,
    WhatsAppProvider,
    NotificationManager,
    NotificationLogService,
    NotificationListener,
  ],
  exports: [NotificationService, NotificationManager],
})
export class NotificationModule {}
