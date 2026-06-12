import { PrismaService } from '../../common/services/prisma.service';
import { Role } from '@prisma/client';
import { CreateComplaintDto, UpdateComplaintStatusDto } from './dto/complaint.dto';
import { NotificationService } from '../notification/notification.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
export declare class ComplaintService {
    private prisma;
    private notificationService;
    private eventEmitter;
    constructor(prisma: PrismaService, notificationService: NotificationService, eventEmitter: EventEmitter2);
    create(citizenId: string, dto: CreateComplaintDto, files?: any[]): Promise<{
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        wardNumber: number | null;
        trackingNumber: string;
        title: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        category: string;
        location: string | null;
        latitude: number | null;
        longitude: number | null;
        citizenId: string;
        officerId: string | null;
    }>;
    findAll(filters: any): Promise<({
        department: {
            id: string;
            name: string;
            description: string | null;
            headId: string | null;
            createdAt: Date;
            updatedAt: Date;
            code: string;
        } | null;
        citizen: {
            phoneNumber: string;
            fullName: string;
        };
        officer: {
            fullName: string;
        } | null;
    } & {
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        wardNumber: number | null;
        trackingNumber: string;
        title: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        category: string;
        location: string | null;
        latitude: number | null;
        longitude: number | null;
        citizenId: string;
        officerId: string | null;
    })[]>;
    findOne(id: string): Promise<{
        department: {
            id: string;
            name: string;
            description: string | null;
            headId: string | null;
            createdAt: Date;
            updatedAt: Date;
            code: string;
        } | null;
        tickets: {
            id: string;
            description: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            complaintId: string;
            assignedToId: string;
        }[];
        feedback: {
            id: string;
            createdAt: Date;
            comment: string | null;
            complaintId: string;
            rating: number;
        } | null;
        attachments: {
            id: string;
            createdAt: Date;
            complaintId: string;
            url: string;
            fileName: string;
            fileType: string;
        }[];
        citizen: {
            phoneNumber: string;
            fullName: string;
        };
        officer: {
            fullName: string;
        } | null;
        timeline: {
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.ComplaintStatus;
            comment: string | null;
            complaintId: string;
            actorId: string | null;
        }[];
    } & {
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        wardNumber: number | null;
        trackingNumber: string;
        title: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        category: string;
        location: string | null;
        latitude: number | null;
        longitude: number | null;
        citizenId: string;
        officerId: string | null;
    }>;
    getStats(): Promise<{
        total: number;
        status: {};
        priority: {};
        categories: {
            name: string;
            value: number;
        }[];
        wards: {
            name: string;
            value: number;
        }[];
        satisfactionScore: number;
        totalFeedback: number;
    }>;
    updateStatus(id: string, actorId: string, actorRole: Role, dto: UpdateComplaintStatusDto): Promise<{
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        wardNumber: number | null;
        trackingNumber: string;
        title: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        category: string;
        location: string | null;
        latitude: number | null;
        longitude: number | null;
        citizenId: string;
        officerId: string | null;
    }>;
    getCitizenComplaints(citizenId: string): Promise<({
        department: {
            id: string;
            name: string;
            description: string | null;
            headId: string | null;
            createdAt: Date;
            updatedAt: Date;
            code: string;
        } | null;
        officer: {
            fullName: string;
        } | null;
    } & {
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        wardNumber: number | null;
        trackingNumber: string;
        title: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        category: string;
        location: string | null;
        latitude: number | null;
        longitude: number | null;
        citizenId: string;
        officerId: string | null;
    })[]>;
    getMapData(filters: any): Promise<{
        department: {
            name: string;
        } | null;
        id: string;
        trackingNumber: string;
        title: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        category: string;
        latitude: number | null;
        longitude: number | null;
    }[]>;
}
