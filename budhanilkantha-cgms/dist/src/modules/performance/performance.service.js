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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PerformanceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/services/prisma.service");
const client_1 = require("@prisma/client");
let PerformanceService = class PerformanceService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getOfficerMetrics() {
        const officers = await this.prisma.user.findMany({
            where: { role: client_1.Role.OFFICER, isActive: true },
            include: {
                handledComplaints: {
                    select: { status: true, slaStatus: true, createdAt: true, updatedAt: true },
                },
            },
        });
        return officers.map((officer) => {
            const complaints = officer.handledComplaints;
            const assigned = complaints.length;
            const resolved = complaints.filter((c) => c.status === client_1.ComplaintStatus.RESOLVED || c.status === client_1.ComplaintStatus.CLOSED);
            let totalResolutionTimeMs = 0;
            resolved.forEach((c) => {
                totalResolutionTimeMs += c.updatedAt.getTime() - c.createdAt.getTime();
            });
            const avgResolutionTimeHours = resolved.length > 0 ? totalResolutionTimeMs / resolved.length / (1000 * 60 * 60) : 0;
            const breached = complaints.filter((c) => c.slaStatus === client_1.SlaStatus.BREACHED).length;
            const slaComplianceRate = assigned > 0 ? ((assigned - breached) / assigned) * 100 : 100;
            const overdue = complaints.filter((c) => c.slaStatus === client_1.SlaStatus.BREACHED &&
                c.status !== client_1.ComplaintStatus.RESOLVED &&
                c.status !== client_1.ComplaintStatus.CLOSED).length;
            return {
                officerId: officer.id,
                officerName: officer.fullName,
                assignedCount: assigned,
                resolvedCount: resolved.length,
                avgResolutionTimeHours: Math.round(avgResolutionTimeHours * 10) / 10,
                slaComplianceRate: Math.round(slaComplianceRate * 10) / 10,
                overdueCases: overdue,
            };
        });
    }
    async getDepartmentMetrics() {
        const departments = await this.prisma.department.findMany({
            include: {
                complaints: {
                    select: { status: true, slaStatus: true, createdAt: true, updatedAt: true },
                },
                ComplaintRouting: {
                    where: { requiresHumanReview: true },
                    select: { id: true },
                },
            },
        });
        return departments.map((dept) => {
            const complaints = dept.complaints;
            const total = complaints.length;
            const open = complaints.filter((c) => c.status !== client_1.ComplaintStatus.RESOLVED && c.status !== client_1.ComplaintStatus.CLOSED);
            const closed = complaints.filter((c) => c.status === client_1.ComplaintStatus.RESOLVED || c.status === client_1.ComplaintStatus.CLOSED);
            const breached = complaints.filter((c) => c.slaStatus === client_1.SlaStatus.BREACHED).length;
            const slaComplianceRate = total > 0 ? ((total - breached) / total) * 100 : 100;
            let totalResolutionTimeMs = 0;
            closed.forEach((c) => {
                totalResolutionTimeMs += c.updatedAt.getTime() - c.createdAt.getTime();
            });
            const avgResolutionTimeHours = closed.length > 0 ? totalResolutionTimeMs / closed.length / (1000 * 60 * 60) : 0;
            const escalated = complaints.filter((c) => c.status === client_1.ComplaintStatus.ESCALATED).length;
            const escalationRate = total > 0 ? (escalated / total) * 100 : 0;
            const humanReviewRate = total > 0 ? (dept.ComplaintRouting.length / total) * 100 : 0;
            return {
                departmentId: dept.id,
                departmentName: dept.name,
                openCases: open.length,
                closedCases: closed.length,
                slaComplianceRate: Math.round(slaComplianceRate * 10) / 10,
                avgResolutionTimeHours: Math.round(avgResolutionTimeHours * 10) / 10,
                humanReviewRate: Math.round(humanReviewRate * 10) / 10,
                escalationRate: Math.round(escalationRate * 10) / 10,
            };
        });
    }
};
exports.PerformanceService = PerformanceService;
exports.PerformanceService = PerformanceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PerformanceService);
//# sourceMappingURL=performance.service.js.map