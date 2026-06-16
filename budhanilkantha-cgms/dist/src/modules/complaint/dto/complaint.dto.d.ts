import { Priority } from '@prisma/client';
export declare class CreateComplaintDto {
    title: string;
    description: string;
    category: string;
    wardNumber?: any;
    location?: string;
    latitude?: number;
    longitude?: number;
    priority?: Priority;
}
export declare class UpdateComplaintStatusDto {
    status: string;
    comment?: string;
    officerId?: string;
    departmentId?: string;
}
export declare class AddEvidenceDto {
    caption: string;
}
export declare class VerifyResolutionDto {
    status: 'ACCEPTED' | 'REJECTED';
    comment?: string;
}
export declare class SubmitFeedbackDto {
    rating: number;
    comment?: string;
}
