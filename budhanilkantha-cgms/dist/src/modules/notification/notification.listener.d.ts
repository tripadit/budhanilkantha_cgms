import { NotificationManager } from './notification.manager';
import { PrismaService } from '../../common/services/prisma.service';
import { ConfigService } from '@nestjs/config';
export declare class NotificationListener {
    private notificationManager;
    private prisma;
    private configService;
    private readonly logger;
    constructor(notificationManager: NotificationManager, prisma: PrismaService, configService: ConfigService);
    handleComplaintCreated(payload: {
        complaintId: string;
    }): Promise<void>;
    handleComplaintAssigned(payload: {
        complaintId: string;
        officerId: string;
    }): Promise<void>;
    handleComplaintAssignedToCitizen(payload: {
        complaintId: string;
    }): Promise<void>;
    handleComplaintStatusUpdated(payload: {
        complaintId: string;
    }): Promise<void>;
}
