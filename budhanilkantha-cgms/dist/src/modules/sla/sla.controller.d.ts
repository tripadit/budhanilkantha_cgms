import { SlaService } from './sla.service';
import { UpdateDepartmentSlaDto } from './dto/sla.dto';
export declare class SlaController {
    private readonly slaService;
    constructor(slaService: SlaService);
    getConfigs(): Promise<{
        departmentId: string;
        departmentName: string;
        targetHours: number;
        warningHours: number;
        escalationHours: number;
        isActive: boolean;
    }[]>;
    updateConfig(departmentId: string, dto: UpdateDepartmentSlaDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string;
        isActive: boolean;
        targetHours: number;
        warningHours: number;
        escalationHours: number;
    }>;
    runSlaCheck(): Promise<{
        message: string;
    }>;
}
