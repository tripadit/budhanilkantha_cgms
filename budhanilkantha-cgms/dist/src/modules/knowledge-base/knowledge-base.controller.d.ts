import { KnowledgeBaseService } from './knowledge-base.service';
import { CreateKnowledgeBaseDto, UpdateKnowledgeBaseDto } from '../ai-copilot/dto/knowledge-base.dto';
import { KnowledgeType } from '@prisma/client';
export declare class KnowledgeBaseController {
    private readonly kbService;
    constructor(kbService: KnowledgeBaseService);
    create(req: any, dto: CreateKnowledgeBaseDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        title: string;
        version: number;
        type: import(".prisma/client").$Enums.KnowledgeType;
        tags: import("@prisma/client/runtime/library").JsonValue | null;
        createdById: string | null;
        content: string;
        sourceDocument: string | null;
        sourceUrl: string | null;
        isGlobal: boolean;
        isPublished: boolean;
        isArchived: boolean;
    }>;
    findAll(type?: KnowledgeType, departmentId?: string, isPublished?: string, search?: string): Promise<({
        department: {
            id: string;
            name: string;
            description: string | null;
            headId: string | null;
            phone: string | null;
            email: string | null;
            officeHours: string | null;
            emergencyContact: string | null;
            createdAt: Date;
            updatedAt: Date;
            code: string;
        } | null;
        createdBy: {
            fullName: string;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        title: string;
        version: number;
        type: import(".prisma/client").$Enums.KnowledgeType;
        tags: import("@prisma/client/runtime/library").JsonValue | null;
        createdById: string | null;
        content: string;
        sourceDocument: string | null;
        sourceUrl: string | null;
        isGlobal: boolean;
        isPublished: boolean;
        isArchived: boolean;
    })[]>;
    getAnalytics(): Promise<{
        overview: {
            totalArticles: number;
            publishedArticles: number;
            totalSearches: number;
            knowledgeHits: number;
            knowledgeMisses: number;
            hitRate: number;
        };
        articlesByType: (import(".prisma/client").Prisma.PickEnumerable<import(".prisma/client").Prisma.CopilotKnowledgeBaseGroupByOutputType, "type"[]> & {
            _count: number;
        })[];
        topReferenced: {
            title: any;
            id: any;
            count: number;
        }[];
    }>;
    getCoverage(): Promise<{
        departments: {
            id: string;
            name: string;
            total: number;
            sops: number;
            policies: number;
            guidelines: number;
            faqs: number;
            score: number;
        }[];
        global: {
            total: number;
            sops: number;
        };
    }>;
    getRecommendations(): Promise<{
        query: any;
        evidence: any;
        recommendedArticle: string;
        priority: string;
    }[]>;
    getKnowledgeGaps(): Promise<unknown>;
    search(req: any, query: string): Promise<unknown>;
    findOne(id: string): Promise<{
        department: {
            id: string;
            name: string;
            description: string | null;
            headId: string | null;
            phone: string | null;
            email: string | null;
            officeHours: string | null;
            emergencyContact: string | null;
            createdAt: Date;
            updatedAt: Date;
            code: string;
        } | null;
        createdBy: {
            fullName: string;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        title: string;
        version: number;
        type: import(".prisma/client").$Enums.KnowledgeType;
        tags: import("@prisma/client/runtime/library").JsonValue | null;
        createdById: string | null;
        content: string;
        sourceDocument: string | null;
        sourceUrl: string | null;
        isGlobal: boolean;
        isPublished: boolean;
        isArchived: boolean;
    }>;
    update(id: string, dto: UpdateKnowledgeBaseDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        title: string;
        version: number;
        type: import(".prisma/client").$Enums.KnowledgeType;
        tags: import("@prisma/client/runtime/library").JsonValue | null;
        createdById: string | null;
        content: string;
        sourceDocument: string | null;
        sourceUrl: string | null;
        isGlobal: boolean;
        isPublished: boolean;
        isArchived: boolean;
    }>;
    remove(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        title: string;
        version: number;
        type: import(".prisma/client").$Enums.KnowledgeType;
        tags: import("@prisma/client/runtime/library").JsonValue | null;
        createdById: string | null;
        content: string;
        sourceDocument: string | null;
        sourceUrl: string | null;
        isGlobal: boolean;
        isPublished: boolean;
        isArchived: boolean;
    }>;
    publish(id: string, isPublished: boolean): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        title: string;
        version: number;
        type: import(".prisma/client").$Enums.KnowledgeType;
        tags: import("@prisma/client/runtime/library").JsonValue | null;
        createdById: string | null;
        content: string;
        sourceDocument: string | null;
        sourceUrl: string | null;
        isGlobal: boolean;
        isPublished: boolean;
        isArchived: boolean;
    }>;
    archive(id: string, isArchived: boolean): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        title: string;
        version: number;
        type: import(".prisma/client").$Enums.KnowledgeType;
        tags: import("@prisma/client/runtime/library").JsonValue | null;
        createdById: string | null;
        content: string;
        sourceDocument: string | null;
        sourceUrl: string | null;
        isGlobal: boolean;
        isPublished: boolean;
        isArchived: boolean;
    }>;
}
