import { Injectable, Logger } from '@nestjs/common';
import { WhatsAppProvider } from './providers/whatsapp.provider';
import { NotificationProvider } from './interfaces/notification-provider.interface';
import { NotificationLogService } from './notification-log.service';

@Injectable()
export class NotificationManager {
  private readonly logger = new Logger(NotificationManager.name);
  private readonly providers: NotificationProvider[] = [];

  constructor(
    private whatsappProvider: WhatsAppProvider,
    private logService: NotificationLogService,
  ) {
    this.providers.push(whatsappProvider);
  }

  async send(
    channel: 'WHATSAPP' | 'SMS' | 'EMAIL',
    recipient: { phone?: string; email?: string; type: 'CITIZEN' | 'OFFICER' },
    event: { type: string; complaintId?: string },
    payload: any,
  ) {
    const provider = this.providers.find((p) => p.getName() === channel);
    if (!provider) {
      this.logger.error(`No provider found for channel: ${channel}`);
      return;
    }

    const logEntry = await this.logService.log({
      complaintId: event.complaintId,
      recipientPhone: recipient.phone || '',
      recipientType: recipient.type,
      eventType: event.type,
      channel,
      status: 'PENDING',
    });

    try {
      const response = await provider.send(payload);
      await this.logService.updateStatus(logEntry.id, 'SUCCESS', response);
      return response;
    } catch (error) {
      await this.logService.updateStatus(
        logEntry.id,
        'FAILED',
        error.response?.data,
        error.response?.data?.error?.message || error.message,
      );
      throw error;
    }
  }
}
