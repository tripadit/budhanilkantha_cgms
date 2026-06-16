import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ExecutiveIntelligenceService } from './executive-intelligence.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('executive')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
export class ExecutiveIntelligenceController {
  constructor(private readonly executiveService: ExecutiveIntelligenceService) {}

  @Get('dashboard')
  async getDashboard() {
    return this.executiveService.getDashboardSummary();
  }

  @Get('hotspots')
  async getHotspots() {
    return this.executiveService.getHotspots();
  }

  @Get('wards')
  async getWardIntelligence() {
    return this.executiveService.getWardIntelligence();
  }

  @Get('departments')
  async getDepartmentIntelligence() {
    return this.executiveService.getDepartmentIntelligence();
  }

  @Get('alerts')
  async getAlerts() {
    return this.executiveService.getAlerts();
  }

  @Post('alerts/generate')
  async generateAlerts() {
    return this.executiveService.generateAlerts();
  }

  @Get('briefing')
  async getBriefing() {
    return this.executiveService.generateBriefing();
  }
}
