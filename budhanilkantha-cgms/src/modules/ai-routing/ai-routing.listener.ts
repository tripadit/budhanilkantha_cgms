import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class AiRoutingListener {
  private readonly logger = new Logger(AiRoutingListener.name);

  constructor(@InjectQueue('routing-queue') private routingQueue: Queue) {}

  @OnEvent('complaint.created')
  async handleComplaintCreated(payload: { complaintId: string }) {
    this.logger.log(
      `Received complaint.created event for ${payload.complaintId}. Adding to queue.`,
    );

    await this.routingQueue.add(
      'analyze-routing',
      {
        complaintId: payload.complaintId,
      },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
        removeOnComplete: true,
      },
    );
  }
}
