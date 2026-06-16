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
var ExecutiveIntelligenceService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExecutiveIntelligenceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/services/prisma.service");
const client_1 = require("@prisma/client");
let ExecutiveIntelligenceService = ExecutiveIntelligenceService_1 = class ExecutiveIntelligenceService {
    prisma;
    logger = new common_1.Logger(ExecutiveIntelligenceService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getDashboardSummary() {
        const now = new Date();
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const [totalOpen, monthlyComplaints, totalSlaBreached, escalated, feedback] = await Promise.all([
            this.prisma.complaint.count({
                where: { status: { notIn: [client_1.ComplaintStatus.RESOLVED, client_1.ComplaintStatus.CLOSED, client_1.ComplaintStatus.REJECTED] } },
            }),
            this.prisma.complaint.count({
                where: { createdAt: { gte: thirtyDaysAgo } },
            }),
            this.prisma.complaint.count({
                where: { slaStatus: client_1.SlaStatus.BREACHED },
            }),
            this.prisma.complaint.count({
                where: { status: client_1.ComplaintStatus.ESCALATED },
            }),
            this.prisma.feedback.aggregate({
                _avg: { rating: true },
            }),
        ]);
        const totalResolved = await this.prisma.complaint.count({
            where: { status: { in: [client_1.ComplaintStatus.RESOLVED, client_1.ComplaintStatus.CLOSED] } }
        });
        const totalAssigned = await this.prisma.complaint.count();
        const slaCompliance = totalAssigned > 0 ? ((totalAssigned - totalSlaBreached) / totalAssigned) * 100 : 100;
        const trendData = await this.prisma.$queryRaw `
      SELECT 
        DATE_TRUNC('day', "createdAt") as day,
        count(*)::int as count
      FROM "Complaint"
      WHERE "createdAt" >= ${thirtyDaysAgo}
      GROUP BY day
      ORDER BY day ASC
    `;
        return {
            widgets: {
                totalOpen,
                monthlyComplaints,
                slaCompliance: Math.round(slaCompliance * 10) / 10,
                escalatedCases: escalated,
                citizenSatisfaction: Math.round((feedback._avg.rating || 0) * 10) / 10,
                avgResolutionTime: 48,
            },
            trends: trendData,
        };
    }
    async getHotspots() {
        const now = new Date();
        const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const wardStats = await this.prisma.$queryRaw `
      SELECT 
        "wardNumber",
        category,
        COUNT(*) as current_count,
        (SELECT COUNT(*) FROM "Complaint" c2 
         WHERE c2."wardNumber" = c."wardNumber" 
         AND c2.category = c.category 
         AND c2."createdAt" >= ${fourteenDaysAgo} 
         AND c2."createdAt" < ${sevenDaysAgo}) as prev_count
      FROM "Complaint" c
      WHERE "createdAt" >= ${sevenDaysAgo}
      GROUP BY "wardNumber", category
      HAVING COUNT(*) > 5
    `;
        const hotspots = wardStats.map(s => {
            const current = Number(s.current_count);
            const prev = Number(s.prev_count) || 1;
            const increase = ((current - prev) / prev) * 100;
            let risk = client_1.AlertSeverity.LOW;
            if (increase > 200 || current > 20)
                risk = client_1.AlertSeverity.CRITICAL;
            else if (increase > 100 || current > 10)
                risk = client_1.AlertSeverity.HIGH;
            else if (increase > 50)
                risk = client_1.AlertSeverity.MEDIUM;
            return {
                wardNumber: s.wardNumber,
                category: s.category,
                currentVolume: current,
                trend: Math.round(increase),
                riskLevel: risk
            };
        }).sort((a, b) => b.trend - a.trend);
        return hotspots;
    }
    async getWardIntelligence() {
        const wards = await this.prisma.complaint.groupBy({
            by: ['wardNumber'],
            _count: { id: true },
        });
        const wardDetails = await Promise.all(wards.map(async (w) => {
            const wardNum = w.wardNumber;
            if (wardNum === null)
                return null;
            const [breached, escalated, feedback] = await Promise.all([
                this.prisma.complaint.count({ where: { wardNumber: wardNum, slaStatus: client_1.SlaStatus.BREACHED } }),
                this.prisma.complaint.count({ where: { wardNumber: wardNum, status: client_1.ComplaintStatus.ESCALATED } }),
                this.prisma.feedback.aggregate({
                    where: { complaint: { wardNumber: wardNum } },
                    _avg: { rating: true }
                })
            ]);
            const total = w._count.id;
            const slaRate = total > 0 ? ((total - breached) / total) * 100 : 100;
            return {
                wardNumber: wardNum,
                volume: total,
                slaPerformance: Math.round(slaRate * 10) / 10,
                escalationRate: Math.round((escalated / total) * 100 * 10) / 10,
                satisfaction: Math.round((feedback._avg.rating || 0) * 10) / 10,
            };
        }));
        return wardDetails.filter(d => d !== null).sort((a, b) => (b?.volume || 0) - (a?.volume || 0));
    }
    async getDepartmentIntelligence() {
        const departments = await this.prisma.department.findMany({
            include: {
                complaints: {
                    select: { status: true, slaStatus: true, createdAt: true, updatedAt: true },
                },
                users: {
                    where: { role: 'OFFICER' },
                    select: { id: true }
                }
            },
        });
        const deptStats = departments.map(dept => {
            const complaints = dept.complaints;
            const total = complaints.length;
            if (total === 0)
                return {
                    id: dept.id,
                    name: dept.name,
                    score: 100,
                    workload: 0,
                    slaCompliance: 100,
                    officerCount: dept.users.length
                };
            const open = complaints.filter(c => c.status !== client_1.ComplaintStatus.RESOLVED && c.status !== client_1.ComplaintStatus.CLOSED).length;
            const breached = complaints.filter(c => c.slaStatus === client_1.SlaStatus.BREACHED).length;
            const slaRate = ((total - breached) / total) * 100;
            const slaScore = slaRate;
            const backlogFactor = Math.max(0, 100 - (open / total) * 100);
            const performanceScore = (slaScore * 0.7) + (backlogFactor * 0.3);
            return {
                id: dept.id,
                name: dept.name,
                workload: total,
                openCases: open,
                slaCompliance: Math.round(slaRate * 10) / 10,
                score: Math.round(performanceScore),
                officerCount: dept.users.length,
                utilization: dept.users.length > 0 ? Math.round((open / dept.users.length) * 10) / 10 : 0
            };
        });
        return deptStats.sort((a, b) => b.score - a.score);
    }
    async getAlerts() {
        return this.prisma.executiveAlert.findMany({
            orderBy: { createdAt: 'desc' },
            take: 20
        });
    }
    async generateAlerts() {
        const hotspots = await this.getHotspots();
        const urgentHotspots = hotspots.filter(h => h.riskLevel === client_1.AlertSeverity.CRITICAL || h.riskLevel === client_1.AlertSeverity.HIGH);
        for (const h of urgentHotspots) {
            await this.prisma.executiveAlert.create({
                data: {
                    title: `Hotspot Detected: Ward ${h.wardNumber}`,
                    message: `${h.category} complaints increased by ${h.trend}% in the last 7 days. Total active cases: ${h.currentVolume}.`,
                    severity: h.riskLevel,
                    type: 'HOTSPOT',
                    metadata: h
                }
            });
        }
        const depts = await this.getDepartmentIntelligence();
        const criticalDepts = depts.filter(d => d.slaCompliance < 60);
        for (const d of criticalDepts) {
            await this.prisma.executiveAlert.create({
                data: {
                    title: `SLA Critical: ${d.name}`,
                    message: `${d.name} department SLA compliance has dropped to ${d.slaCompliance}%. ${d.openCases} cases pending.`,
                    severity: client_1.AlertSeverity.CRITICAL,
                    type: 'SLA_CRITICAL',
                    metadata: d
                }
            });
        }
        return { count: urgentHotspots.length + criticalDepts.length };
    }
    async generateBriefing() {
        const [summary, hotspots, depts, wards] = await Promise.all([
            this.getDashboardSummary(),
            this.getHotspots(),
            this.getDepartmentIntelligence(),
            this.getWardIntelligence()
        ]);
        const topRisks = hotspots.slice(0, 3).map(h => ({
            issue: `${h.category} spike in Ward ${h.wardNumber}`,
            risk: h.riskLevel,
            trend: `${h.trend}% increase`
        }));
        return {
            timestamp: new Date(),
            executiveSummary: "Municipal operations are stable but require intervention in Infrastructure and Waste management in Wards 5 and 8.",
            topRisks,
            performance: {
                bestDepartment: depts[0]?.name,
                worstDepartment: depts[depts.length - 1]?.name,
                bestWard: wards[wards.length - 1]?.wardNumber,
                worstWard: wards[0]?.wardNumber
            },
            metrics: {
                totalOpen: summary.widgets.totalOpen,
                slaCompliance: summary.widgets.slaCompliance,
                satisfaction: summary.widgets.citizenSatisfaction
            }
        };
    }
};
exports.ExecutiveIntelligenceService = ExecutiveIntelligenceService;
exports.ExecutiveIntelligenceService = ExecutiveIntelligenceService = ExecutiveIntelligenceService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ExecutiveIntelligenceService);
//# sourceMappingURL=executive-intelligence.service.js.map