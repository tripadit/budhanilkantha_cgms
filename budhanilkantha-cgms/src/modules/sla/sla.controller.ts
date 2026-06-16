import { Controller, Get, Put, Body, Param, UseGuards, Post } from '@nestjs/common';
import { SlaService } from './sla.service';
import { UpdateDepartmentSlaDto, SlaConfigResponseDto } from './dto/sla.dto';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('SLA Management')
@ApiBearerAuth()
@Controller('sla')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SlaController {
  constructor(private readonly slaService: SlaService) {}

  @Get('configs')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get all department SLA configurations' })
  async getConfigs() {
    return this.slaService.getConfigs();
  }

  @Put('config/:departmentId')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update SLA configuration for a department' })
  async updateConfig(
    @Param('departmentId') departmentId: string,
    @Body() dto: UpdateDepartmentSlaDto,
  ) {
    return this.slaService.updateConfig(departmentId, dto);
  }

  @Post('check-all')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Manual trigger for SLA breach check (typically cron)' })
  async runSlaCheck() {
    await this.slaService.runSlaCheck();
    return { message: 'SLA check initiated' };
  }
}
