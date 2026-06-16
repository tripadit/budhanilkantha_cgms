import { PerformanceService } from './performance.service';
export declare class PerformanceController {
    private readonly performanceService;
    constructor(performanceService: PerformanceService);
    getOfficerMetrics(): Promise<{
        officerId: string;
        officerName: string;
        assignedCount: number;
        resolvedCount: number;
        avgResolutionTimeHours: number;
        slaComplianceRate: number;
        overdueCases: number;
    }[]>;
    getDepartmentMetrics(): Promise<{
        departmentId: string;
        departmentName: string;
        openCases: number;
        closedCases: number;
        slaComplianceRate: number;
        avgResolutionTimeHours: number;
        humanReviewRate: number;
        escalationRate: number;
    }[]>;
}
