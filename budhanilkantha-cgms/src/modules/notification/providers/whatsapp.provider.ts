import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { NotificationProvider } from '../interfaces/notification-provider.interface';

@Injectable()
export class WhatsAppProvider implements NotificationProvider {
  private readonly logger = new Logger(WhatsAppProvider.name);
  private readonly accessToken: string;
  private readonly phoneNumberId: string;
  private readonly apiVersion: string;

  constructor(private configService: ConfigService) {
    this.accessToken =
      this.configService.get<string>('WHATSAPP_ACCESS_TOKEN') || '';
    this.phoneNumberId =
      this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID') || '';
    this.apiVersion = this.configService.get<string>(
      'WHATSAPP_API_VERSION',
      'v20.0',
    );

    this.logger.log(
      `WhatsApp Provider initialized. Token length: ${this.accessToken.length}, Phone ID: ${this.phoneNumberId}, API Version: ${this.apiVersion}`,
    );

    if (!this.accessToken || !this.phoneNumberId) {
      this.logger.error(
        'WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_NUMBER_ID is not defined in environment variables.',
      );
    }
  }

  getName(): string {
    return 'WHATSAPP';
  }

  async send(payload: any): Promise<any> {
    if (!this.accessToken || !this.phoneNumberId) {
      throw new Error('WhatsApp configuration missing');
    }

    const url = `https://graph.facebook.com/${this.apiVersion}/${this.phoneNumberId}/messages`;
    const maxRetries = 3;
    let lastError: any;

    for (let i = 0; i < maxRetries; i++) {
      try {
        this.logger.log(
          `Sending WhatsApp message to ${payload.to} (Attempt ${i + 1}) using URL: ${url}`,
        );
        const response = await axios.post(
          url,
          {
            messaging_product: 'whatsapp',
            ...payload,
          },
          {
            headers: {
              Authorization: `Bearer ${this.accessToken}`,
              'Content-Type': 'application/json',
            },
          },
        );
        return response.data;
      } catch (error) {
        lastError = error;
        this.logger.warn(
          `Attempt ${i + 1} failed: ${error.response?.data?.error?.message || error.message}`,
        );
        if (i < maxRetries - 1) {
          await new Promise((resolve) => setTimeout(resolve, 1000 * (i + 1))); // Exponential-ish backoff
        }
      }
    }

    this.logger.error(
      `Failed to send WhatsApp message after ${maxRetries} attempts.`,
    );
    throw lastError;
  }
}
