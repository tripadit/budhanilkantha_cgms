import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { AiRoutingService } from './ai-routing.service';
import { OfficerAssignmentService } from './officer-assignment.service';
import { PrismaService } from '../../common/services/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
export declare class RoutingProcessor extends WorkerHost {
    private aiRoutingService;
    private officerAssignmentService;
    private prisma;
    private eventEmitter;
    private readonly logger;
    constructor(aiRoutingService: AiRoutingService, officerAssignmentService: OfficerAssignmentService, prisma: PrismaService, eventEmitter: EventEmitter2);
    process(job: Job<any>): Promise<any>;
    private executeRoutingTransaction;
    onFailed(job: Job, error: Error): Promise<void>;
}
