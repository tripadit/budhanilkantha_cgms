import { PrismaService } from '../../common/services/prisma.service';
export declare class NotificationService {
    private prisma;
    constructor(prisma: PrismaService);
    create(userId: string, title: string, message: string, type?: string): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        type: string;
        message: string;
        isRead: boolean;
        userId: string;
    }>;
    findAll(userId: string): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        type: string;
        message: string;
        isRead: boolean;
        userId: string;
    }[]>;
    markAsRead(id: string): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        type: string;
        message: string;
        isRead: boolean;
        userId: string;
    }>;
    markAllAsRead(userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
}
