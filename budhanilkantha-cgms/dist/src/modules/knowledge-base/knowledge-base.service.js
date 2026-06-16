"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var KnowledgeBaseService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.KnowledgeBaseService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/services/prisma.service");
const client_1 = require("@prisma/client");
let KnowledgeBaseService = KnowledgeBaseService_1 = class KnowledgeBaseService {
    prisma;
    logger = new common_1.Logger(KnowledgeBaseService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, dto) {
        return this.prisma.copilotKnowledgeBase.create({
            data: {
                ...dto,
                createdById: userId,
            },
        });
    }
    async findAll(filters) {
        const where = {};
        if (filters.type)
            where.type = filters.type;
        if (filters.departmentId)
            where.departmentId = filters.departmentId;
        if (filters.isPublished !== undefined)
            where.isPublished = filters.isPublished;
        if (filters.search) {
            where.OR = [
                { title: { contains: filters.search, mode: 'insensitive' } },
                { content: { contains: filters.search, mode: 'insensitive' } },
            ];
        }
        return this.prisma.copilotKnowledgeBase.findMany({
            where,
            include: { department: true, createdBy: { select: { fullName: true } } },
            orderBy: { updatedAt: 'desc' },
        });
    }
    async findOne(id) {
        const article = await this.prisma.copilotKnowledgeBase.findUnique({
            where: { id },
            include: { department: true, createdBy: { select: { fullName: true } } },
        });
        if (!article)
            throw new common_1.NotFoundException('Knowledge article not found');
        return article;
    }
    async update(id, dto) {
        await this.findOne(id);
        return this.prisma.copilotKnowledgeBase.update({
            where: { id },
            data: {
                ...dto,
                version: { increment: 1 },
            },
        });
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.copilotKnowledgeBase.delete({ where: { id } });
    }
    async publish(id, isPublished) {
        await this.findOne(id);
        return this.prisma.copilotKnowledgeBase.update({
            where: { id },
            data: { isPublished },
        });
    }
    async archive(id, isArchived) {
        await this.findOne(id);
        return this.prisma.copilotKnowledgeBase.update({
            where: { id },
            data: { isArchived },
        });
    }
    async searchKnowledge(query, user, limit = 10) {
        const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
        const deptId = user?.departmentId;
        const results = await this.prisma.$queryRaw `
      SELECT 
        id, 
        title, 
        type, 
        content,
        "isGlobal",
        "departmentId",
        ts_rank(
          setweight(to_tsvector('english', title), 'A') || 
          setweight(to_tsvector('english', content), 'B') ||
          setweight(to_tsvector('english', COALESCE(tags::text, '')), 'C'),
          websearch_to_tsquery('english', ${query})
        ) as relevance,
        ts_headline('english', content, websearch_to_tsquery('english', ${query})) as snippet
      FROM "CopilotKnowledgeBase"
      WHERE 
        "isPublished" = true AND "isArchived" = false AND
        (
          to_tsvector('english', title) @@ websearch_to_tsquery('english', ${query}) OR
          to_tsvector('english', content) @@ websearch_to_tsquery('english', ${query}) OR
          to_tsvector('english', COALESCE(tags::text, '')) @@ websearch_to_tsquery('english', ${query})
        )
        ${isAdmin ? client_1.Prisma.empty : client_1.Prisma.sql `AND ("isGlobal" = true OR "departmentId" = ${deptId})`}
      ORDER BY relevance DESC
      LIMIT ${limit};
    `;
        return results;
    }
    async getCoverage() {
        const depts = await this.prisma.department.findMany({
            include: {
                knowledgeArticles: {
                    where: { isArchived: false }
                }
            }
        });
        const globalArticles = await this.prisma.copilotKnowledgeBase.findMany({
            where: { isGlobal: true, isArchived: false }
        });
        const stats = depts.map(d => {
            const articles = d.knowledgeArticles;
            const sops = articles.filter(a => a.type === 'SOP').length;
            const policies = articles.filter(a => a.type === 'POLICY').length;
            const guidelines = articles.filter(a => a.type === 'GUIDELINE').length;
            const faqs = articles.filter(a => a.type === 'FAQ').length;
            const score = (Math.min(sops, 1) * 40) + (Math.min(policies, 1) * 30) + (Math.min(guidelines, 1) * 20) + (Math.min(faqs, 1) * 10);
            return {
                id: d.id,
                name: d.name,
                total: articles.length,
                sops,
                policies,
                guidelines,
                faqs,
                score
            };
        });
        return {
            departments: stats,
            global: {
                total: globalArticles.length,
                sops: globalArticles.filter(a => a.type === 'SOP').length,
            }
        };
    }
    async getRecommendations() {
        const gaps = await this.getKnowledgeGaps();
        return gaps.map(gap => ({
            query: gap.query,
            evidence: gap.count,
            recommendedArticle: `Standard Procedure for ${gap.query.substring(0, 30)}...`,
            priority: gap.count > 10 ? 'HIGH' : 'MEDIUM'
        }));
    }
    async getAnalytics() {
        const totalArticles = await this.prisma.copilotKnowledgeBase.count();
        const publishedArticles = await this.prisma.copilotKnowledgeBase.count({ where: { isPublished: true } });
        const articlesByType = await this.prisma.copilotKnowledgeBase.groupBy({
            by: ['type'],
            _count: true,
        });
        const recentAnalytics = await this.prisma.copilotAnalytics.findMany({
            where: { action: { in: ['KNOWLEDGE_HIT', 'KNOWLEDGE_MISS', 'KNOWLEDGE_SEARCH'] } },
            orderBy: { createdAt: 'desc' },
            take: 100,
        });
        const totalSearches = recentAnalytics.filter(a => a.action === 'KNOWLEDGE_SEARCH').length;
        const knowledgeHits = recentAnalytics.filter(a => a.metadata?.foundKnowledge === true).length;
        const knowledgeMisses = recentAnalytics.filter(a => a.metadata?.foundKnowledge === false).length;
        const referencedArticles = await this.prisma.copilotAnalytics.groupBy({
            where: { action: 'ARTICLE_REFERENCED' },
            by: ['metadata'],
            _count: true,
        });
        return {
            overview: {
                totalArticles,
                publishedArticles,
                totalSearches,
                knowledgeHits,
                knowledgeMisses,
                hitRate: totalSearches > 0 ? (knowledgeHits / totalSearches) * 100 : 0,
            },
            articlesByType,
            topReferenced: referencedArticles.map(ra => ({
                title: ra.metadata?.articleTitle,
                id: ra.metadata?.articleId,
                count: ra._count,
            })).sort((a, b) => b.count - a.count).slice(0, 5),
        };
    }
    async getKnowledgeGaps() {
        const gaps = await this.prisma.$queryRaw `
      SELECT 
        (metadata->>'query') as query, 
        count(*)::int as count
      FROM "CopilotAnalytics"
      WHERE action = 'KNOWLEDGE_SEARCH' AND (metadata->>'foundKnowledge')::boolean = false
      GROUP BY (metadata->>'query')
      ORDER BY count DESC
      LIMIT 10;
    `;
        return gaps;
    }
};
exports.KnowledgeBaseService = KnowledgeBaseService;
exports.KnowledgeBaseService = KnowledgeBaseService = KnowledgeBaseService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], KnowledgeBaseService);
//# sourceMappingURL=knowledge-base.service.js.map