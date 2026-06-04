import { Priority } from '@prisma/client';
export declare class CreateComplaintDto {
    title: string;
    description: string;
    category: string;
    wardNumber?: any;
    location?: string;
    priority?: Priority;
}
export declare class UpdateComplaintStatusDto {
    status: string;
    comment?: string;
    officerId?: string;
    departmentId?: string;
}
