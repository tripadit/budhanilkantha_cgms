import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AdminRoutingService } from './admin-routing.service';
import {
  RoutingQueueQueryDto,
  ApproveRoutingDto,
  ReassignRoutingDto,
} from './dto/admin-routing.dto';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('admin/routing')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
export class AdminRoutingController {
  constructor(private readonly adminRoutingService: AdminRoutingService) {}

  @Get('queue')
  async getQueue(@Query() query: RoutingQueueQueryDto) {
    return this.adminRoutingService.getRoutingQueue(query);
  }

  @Get(':complaintId/history')
  async getHistory(@Param('complaintId') complaintId: string) {
    return this.adminRoutingService.getRoutingHistory(complaintId);
  }

  @Get(':complaintId/insights')
  async getInsights(@Param('complaintId') complaintId: string) {
    return this.adminRoutingService.getAiInsights(complaintId);
  }

  @Post(':complaintId/approve')
  async approve(
    @Param('complaintId') complaintId: string,
    @Request() req: any,
    @Body() dto: ApproveRoutingDto,
  ) {
    return this.adminRoutingService.approveRouting(
      complaintId,
      req.user.id,
      dto,
    );
  }

  @Post(':complaintId/reassign')
  async reassign(
    @Param('complaintId') complaintId: string,
    @Request() req: any,
    @Body() dto: ReassignRoutingDto,
  ) {
    return this.adminRoutingService.reassignRouting(
      complaintId,
      req.user.id,
      dto,
    );
  }

  @Get('analytics')
  async getAnalytics() {
    return this.adminRoutingService.getAnalyticsFoundation();
  }
}
