export declare class UpdateDepartmentSlaDto {
    targetHours: number;
    warningHours: number;
    escalationHours: number;
    isActive?: boolean;
}
export declare class SlaConfigResponseDto {
    departmentId: string;
    departmentName: string;
    targetHours: number;
    warningHours: number;
    escalationHours: number;
    isActive: boolean;
}
