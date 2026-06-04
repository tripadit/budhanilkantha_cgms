import { RoutingStatus, UrgencyLevel } from '@prisma/client';
export declare class RoutingQueueQueryDto {
    page?: number;
    limit?: number;
    status?: RoutingStatus;
    urgency?: UrgencyLevel;
    departmentId?: string;
    complaintId?: string;
    minConfidence?: number;
    maxConfidence?: number;
}
export declare class ApproveRoutingDto {
    comment?: string;
}
export declare class ReassignRoutingDto {
    targetDepartmentId: string;
    reason: string;
    targetOfficerId?: string;
}
