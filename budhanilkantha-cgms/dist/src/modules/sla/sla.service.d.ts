import { PrismaService } from '../../common/services/prisma.service';
import { UpdateDepartmentSlaDto } from './dto/sla.dto';
import { NotificationService } from '../notification/notification.service';
export declare class SlaService {
    private prisma;
    private notificationService;
    private readonly logger;
    constructor(prisma: PrismaService, notificationService: NotificationService);
    getConfigs(): Promise<{
        departmentId: string;
        departmentName: string;
        targetHours: number;
        warningHours: number;
        escalationHours: number;
        isActive: boolean;
    }[]>;
    updateConfig(departmentId: string, dto: UpdateDepartmentSlaDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string;
        isActive: boolean;
        targetHours: number;
        warningHours: number;
        escalationHours: number;
    }>;
    handleComplaintEvents(payload: {
        complaintId: string;
    }): Promise<void>;
    calculateComplaintSla(complaintId: string): Promise<{
        status: import(".prisma/client").$Enums.SlaStatus;
        elapsedHours: number;
        remainingHours: number;
        deadline: Date;
    } | undefined>;
    private triggerEscalation;
    runSlaCheck(): Promise<void>;
}
