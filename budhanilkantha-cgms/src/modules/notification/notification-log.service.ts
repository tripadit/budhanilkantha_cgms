import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';

@Injectable()
export class NotificationLogService {
  constructor(private prisma: PrismaService) {}

  async log(data: {
    complaintId?: string;
    recipientPhone: string;
    recipientType: string;
    eventType: string;
    channel: string;
    status: 'PENDING' | 'SUCCESS' | 'FAILED';
    responsePayload?: any;
    errorMessage?: string;
  }) {
    return this.prisma.notificationLog.create({
      data: {
        ...data,
        responsePayload: data.responsePayload || undefined,
      },
    });
  }

  async updateStatus(
    id: string,
    status: 'SUCCESS' | 'FAILED',
    responsePayload?: any,
    errorMessage?: string,
  ) {
    return this.prisma.notificationLog.update({
      where: { id },
      data: {
        status,
        responsePayload: responsePayload || undefined,
        errorMessage,
      },
    });
  }
}
