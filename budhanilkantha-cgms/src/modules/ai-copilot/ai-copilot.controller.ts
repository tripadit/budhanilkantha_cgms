import { Controller, Get, Post, Body, Param, UseGuards, Req } from '@nestjs/common';
import { AiCopilotService } from './ai-copilot.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('ai-copilot')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AiCopilotController {
  constructor(private readonly aiCopilotService: AiCopilotService) {}

  @Get('intelligence/:complaintId')
  @Roles(Role.OFFICER, Role.DEPARTMENT_HEAD, Role.ADMIN)
  async getIntelligence(@Param('complaintId') complaintId: string) {
    return await this.aiCopilotService.getIntelligence(complaintId);
  }

  @Post('intelligence/:complaintId')
  @Roles(Role.OFFICER, Role.DEPARTMENT_HEAD, Role.ADMIN)
  async generateIntelligence(@Param('complaintId') complaintId: string, @Req() req: any) {
    const result = await this.aiCopilotService.generateIntelligence(complaintId);
    await this.aiCopilotService.trackAnalytics(req.user.userId, complaintId, 'INTELLIGENCE', 10);
    return result;
  }

  @Post('resolution-draft/:complaintId')
  @Roles(Role.OFFICER, Role.DEPARTMENT_HEAD, Role.ADMIN)
  async generateResolutionDraft(@Param('complaintId') complaintId: string, @Req() req: any) {
    const result = await this.aiCopilotService.generateResolutionDraft(complaintId);
    await this.aiCopilotService.trackAnalytics(req.user.userId, complaintId, 'RESOLUTION_DRAFT', 20);
    return result;
  }

  @Get('similar/:complaintId')
  @Roles(Role.OFFICER, Role.DEPARTMENT_HEAD, Role.ADMIN)
  async findSimilar(@Param('complaintId') complaintId: string, @Req() req: any) {
    const result = await this.aiCopilotService.findSimilarComplaints(complaintId);
    await this.aiCopilotService.trackAnalytics(req.user.userId, complaintId, 'SIMILAR_SEARCH', 5);
    return result;
  }

  @Post('chat')
  @Roles(Role.OFFICER, Role.DEPARTMENT_HEAD, Role.ADMIN)
  async chat(@Body() body: { complaintId: string; query: string }, @Req() req: any) {
    const result = await this.aiCopilotService.copilotChat(body.complaintId, body.query);
    await this.aiCopilotService.trackAnalytics(req.user.userId, body.complaintId, 'CHAT', 5);
    return result;
  }
}
