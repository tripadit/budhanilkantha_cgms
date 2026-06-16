import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Put, 
  Delete, 
  UseGuards, 
  Query, 
  Req 
} from '@nestjs/common';
import { KnowledgeBaseService } from './knowledge-base.service';
import { CreateKnowledgeBaseDto, UpdateKnowledgeBaseDto } from '../ai-copilot/dto/knowledge-base.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role, KnowledgeType } from '@prisma/client';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Knowledge Base')
@ApiBearerAuth()
@Controller('knowledge-base')
@UseGuards(JwtAuthGuard, RolesGuard)
export class KnowledgeBaseController {
  constructor(private readonly kbService: KnowledgeBaseService) {}

  @Post()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Create a new knowledge article (Admin only)' })
  async create(@Req() req: any, @Body() dto: CreateKnowledgeBaseDto) {
    return this.kbService.create(req.user.id, dto);
  }

  @Get()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.OFFICER, Role.DEPARTMENT_HEAD)
  @ApiOperation({ summary: 'List all knowledge articles' })
  async findAll(
    @Query('type') type?: KnowledgeType,
    @Query('departmentId') departmentId?: string,
    @Query('isPublished') isPublished?: string,
    @Query('search') search?: string,
  ) {
    return this.kbService.findAll({
      type,
      departmentId,
      isPublished: isPublished === 'true' ? true : isPublished === 'false' ? false : undefined,
      search,
    });
  }

  @Get('analytics')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get knowledge base usage analytics' })
  async getAnalytics() {
    return this.kbService.getAnalytics();
  }

  @Get('coverage')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get knowledge coverage by department' })
  async getCoverage() {
    return this.kbService.getCoverage();
  }

  @Get('recommendations')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get AI-driven knowledge gap recommendations' })
  async getRecommendations() {
    return this.kbService.getRecommendations();
  }

  @Get('gaps')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Detect knowledge gaps (unanswered queries)' })
  async getKnowledgeGaps() {
    return this.kbService.getKnowledgeGaps();
  }

  @Get('search')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.OFFICER, Role.DEPARTMENT_HEAD)
  @ApiOperation({ summary: 'Full-text search in knowledge base with visibility rules' })
  async search(@Req() req: any, @Query('q') query: string) {
    return this.kbService.searchKnowledge(query, req.user);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.OFFICER, Role.DEPARTMENT_HEAD)
  @ApiOperation({ summary: 'Get knowledge article details' })
  async findOne(@Param('id') id: string) {
    return this.kbService.findOne(id);
  }

  @Put(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update knowledge article' })
  async update(@Param('id') id: string, @Body() dto: UpdateKnowledgeBaseDto) {
    return this.kbService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Delete knowledge article' })
  async remove(@Param('id') id: string) {
    return this.kbService.remove(id);
  }

  @Put(':id/publish')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Toggle publish status' })
  async publish(@Param('id') id: string, @Body('isPublished') isPublished: boolean) {
    return this.kbService.publish(id, isPublished);
  }

  @Put(':id/archive')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Toggle archive status' })
  async archive(@Param('id') id: string, @Body('isArchived') isArchived: boolean) {
    return this.kbService.archive(id, isArchived);
  }
}
