import { PrismaService } from '../../common/services/prisma.service';
export declare class NotificationLogService {
    private prisma;
    constructor(prisma: PrismaService);
    log(data: {
        complaintId?: string;
        recipientPhone: string;
        recipientType: string;
        eventType: string;
        channel: string;
        status: 'PENDING' | 'SUCCESS' | 'FAILED';
        responsePayload?: any;
        errorMessage?: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        status: string;
        complaintId: string | null;
        recipientPhone: string;
        recipientType: string;
        eventType: string;
        channel: string;
        responsePayload: import("@prisma/client/runtime/library").JsonValue | null;
        errorMessage: string | null;
    }>;
    updateStatus(id: string, status: 'SUCCESS' | 'FAILED', responsePayload?: any, errorMessage?: string): Promise<{
        id: string;
        createdAt: Date;
        status: string;
        complaintId: string | null;
        recipientPhone: string;
        recipientType: string;
        eventType: string;
        channel: string;
        responsePayload: import("@prisma/client/runtime/library").JsonValue | null;
        errorMessage: string | null;
    }>;
}
