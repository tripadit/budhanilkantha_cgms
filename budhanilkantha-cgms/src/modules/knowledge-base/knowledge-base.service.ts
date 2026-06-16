import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { CreateKnowledgeBaseDto, UpdateKnowledgeBaseDto } from '../ai-copilot/dto/knowledge-base.dto';
import { KnowledgeType, Prisma } from '@prisma/client';

@Injectable()
export class KnowledgeBaseService {
  private readonly logger = new Logger(KnowledgeBaseService.name);

  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateKnowledgeBaseDto) {
    return this.prisma.copilotKnowledgeBase.create({
      data: {
        ...dto,
        createdById: userId,
      },
    });
  }

  async findAll(filters: { type?: KnowledgeType; departmentId?: string; isPublished?: boolean; search?: string }) {
    const where: any = {};
    if (filters.type) where.type = filters.type;
    if (filters.departmentId) where.departmentId = filters.departmentId;
    if (filters.isPublished !== undefined) where.isPublished = filters.isPublished;
    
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

  async findOne(id: string) {
    const article = await this.prisma.copilotKnowledgeBase.findUnique({
      where: { id },
      include: { department: true, createdBy: { select: { fullName: true } } },
    });
    if (!article) throw new NotFoundException('Knowledge article not found');
    return article;
  }

  async update(id: string, dto: UpdateKnowledgeBaseDto) {
    await this.findOne(id);
    return this.prisma.copilotKnowledgeBase.update({
      where: { id },
      data: {
        ...dto,
        version: { increment: 1 },
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.copilotKnowledgeBase.delete({ where: { id } });
  }

  async publish(id: string, isPublished: boolean) {
    await this.findOne(id);
    return this.prisma.copilotKnowledgeBase.update({
      where: { id },
      data: { isPublished },
    });
  }

  async archive(id: string, isArchived: boolean) {
    await this.findOne(id);
    return this.prisma.copilotKnowledgeBase.update({
      where: { id },
      data: { isArchived },
    });
  }

  /**
   * PostgreSQL Full Text Search implementation
   * Updated for Phase 11.0E: websearch_to_tsquery + department security
   */
  async searchKnowledge(query: string, user?: { id: string; role: string; departmentId?: string }, limit = 10) {
    const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
    const deptId = user?.departmentId;

    const results = await this.prisma.$queryRaw`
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
        ${isAdmin ? Prisma.empty : Prisma.sql`AND ("isGlobal" = true OR "departmentId" = ${deptId})`}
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
      
      // Basic coverage score: (min(sops, 1)*40 + min(policies, 1)*30 + min(guidelines, 1)*20 + min(faqs, 1)*10)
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
    const gaps = await this.getKnowledgeGaps() as any[];
    
    // For each gap, try to match it to a department via previous search metadata or AI routing data
    // For now, we return a list of high-intent missing knowledge articles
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

    // Aggregate searches
    const totalSearches = recentAnalytics.filter(a => a.action === 'KNOWLEDGE_SEARCH').length;
    const knowledgeHits = recentAnalytics.filter(a => (a.metadata as any)?.foundKnowledge === true).length;
    const knowledgeMisses = recentAnalytics.filter(a => (a.metadata as any)?.foundKnowledge === false).length;

    // Top referenced articles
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
        title: (ra.metadata as any)?.articleTitle,
        id: (ra.metadata as any)?.articleId,
        count: ra._count,
      })).sort((a, b) => b.count - a.count).slice(0, 5),
    };
  }

  async getKnowledgeGaps() {
    const gaps = await this.prisma.$queryRaw`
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
}
