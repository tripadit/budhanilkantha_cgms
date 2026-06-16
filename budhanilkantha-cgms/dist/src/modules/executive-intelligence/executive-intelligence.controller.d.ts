import { ExecutiveIntelligenceService } from './executive-intelligence.service';
export declare class ExecutiveIntelligenceController {
    private readonly executiveService;
    constructor(executiveService: ExecutiveIntelligenceService);
    getDashboard(): Promise<{
        widgets: {
            totalOpen: number;
            monthlyComplaints: number;
            slaCompliance: number;
            escalatedCases: number;
            citizenSatisfaction: number;
            avgResolutionTime: number;
        };
        trends: unknown;
    }>;
    getHotspots(): Promise<{
        wardNumber: any;
        category: any;
        currentVolume: number;
        trend: number;
        riskLevel: import(".prisma/client").$Enums.AlertSeverity;
    }[]>;
    getWardIntelligence(): Promise<{
        wardNumber: number;
        volume: number;
        slaPerformance: number;
        escalationRate: number;
        satisfaction: number;
    }[]>;
    getDepartmentIntelligence(): Promise<({
        id: string;
        name: string;
        score: number;
        workload: number;
        slaCompliance: number;
        officerCount: number;
        openCases?: undefined;
        utilization?: undefined;
    } | {
        id: string;
        name: string;
        workload: number;
        openCases: number;
        slaCompliance: number;
        score: number;
        officerCount: number;
        utilization: number;
    })[]>;
    getAlerts(): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        type: string;
        message: string;
        isRead: boolean;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        severity: import(".prisma/client").$Enums.AlertSeverity;
    }[]>;
    generateAlerts(): Promise<{
        count: number;
    }>;
    getBriefing(): Promise<{
        timestamp: Date;
        executiveSummary: string;
        topRisks: {
            issue: string;
            risk: import(".prisma/client").$Enums.AlertSeverity;
            trend: string;
        }[];
        performance: {
            bestDepartment: string;
            worstDepartment: string;
            bestWard: number;
            worstWard: number;
        };
        metrics: {
            totalOpen: number;
            slaCompliance: number;
            satisfaction: number;
        };
    }>;
}
