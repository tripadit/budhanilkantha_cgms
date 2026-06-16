import { Controller, Get, UseGuards } from '@nestjs/common';
import { PerformanceService } from './performance.service';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Performance')
@ApiBearerAuth()
@Controller('performance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PerformanceController {
  constructor(private readonly performanceService: PerformanceService) {}

  @Get('officers')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.DEPARTMENT_HEAD)
  @ApiOperation({ summary: 'Get performance metrics for all officers' })
  async getOfficerMetrics() {
    return this.performanceService.getOfficerMetrics();
  }

  @Get('departments')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get performance metrics for all departments' })
  async getDepartmentMetrics() {
    return this.performanceService.getDepartmentMetrics();
  }
}
