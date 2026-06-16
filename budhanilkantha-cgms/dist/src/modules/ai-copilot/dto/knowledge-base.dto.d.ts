import { KnowledgeType } from '@prisma/client';
export declare class CreateKnowledgeBaseDto {
    title: string;
    content: string;
    type: KnowledgeType;
    departmentId?: string;
    tags?: any;
    sourceDocument?: string;
    sourceUrl?: string;
    isGlobal?: boolean;
}
export declare class UpdateKnowledgeBaseDto extends CreateKnowledgeBaseDto {
    isPublished?: boolean;
    isArchived?: boolean;
}
