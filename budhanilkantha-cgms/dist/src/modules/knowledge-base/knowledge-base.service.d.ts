import { PrismaService } from '../../common/services/prisma.service';
import { CreateKnowledgeBaseDto, UpdateKnowledgeBaseDto } from '../ai-copilot/dto/knowledge-base.dto';
import { KnowledgeType, Prisma } from '@prisma/client';
export declare class KnowledgeBaseService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    create(userId: string, dto: CreateKnowledgeBaseDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        title: string;
        version: number;
        type: import(".prisma/client").$Enums.KnowledgeType;
        tags: Prisma.JsonValue | null;
        createdById: string | null;
        content: string;
        sourceDocument: string | null;
        sourceUrl: string | null;
        isGlobal: boolean;
        isPublished: boolean;
        isArchived: boolean;
    }>;
    findAll(filters: {
        type?: KnowledgeType;
        departmentId?: string;
        isPublished?: boolean;
        search?: string;
    }): Promise<({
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
        tags: Prisma.JsonValue | null;
        createdById: string | null;
        content: string;
        sourceDocument: string | null;
        sourceUrl: string | null;
        isGlobal: boolean;
        isPublished: boolean;
        isArchived: boolean;
    })[]>;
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
        tags: Prisma.JsonValue | null;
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
        tags: Prisma.JsonValue | null;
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
        tags: Prisma.JsonValue | null;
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
        tags: Prisma.JsonValue | null;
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
        tags: Prisma.JsonValue | null;
        createdById: string | null;
        content: string;
        sourceDocument: string | null;
        sourceUrl: string | null;
        isGlobal: boolean;
        isPublished: boolean;
        isArchived: boolean;
    }>;
    searchKnowledge(query: string, user?: {
        id: string;
        role: string;
        departmentId?: string;
    }, limit?: number): Promise<unknown>;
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
    getAnalytics(): Promise<{
        overview: {
            totalArticles: number;
            publishedArticles: number;
            totalSearches: number;
            knowledgeHits: number;
            knowledgeMisses: number;
            hitRate: number;
        };
        articlesByType: (Prisma.PickEnumerable<Prisma.CopilotKnowledgeBaseGroupByOutputType, "type"[]> & {
            _count: number;
        })[];
        topReferenced: {
            title: any;
            id: any;
            count: number;
        }[];
    }>;
    getKnowledgeGaps(): Promise<unknown>;
}
