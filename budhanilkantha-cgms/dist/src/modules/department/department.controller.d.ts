import { DepartmentService } from './department.service';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto/department.dto';
export declare class DepartmentController {
    private readonly departmentService;
    constructor(departmentService: DepartmentService);
    create(createDepartmentDto: CreateDepartmentDto): Promise<{
        id: string;
        name: string;
        description: string | null;
        headId: string | null;
        phone: string | null;
        email: string | null;
        officeHours: string | null;
        emergencyContact: string | null;
        createdAt: Date;
        updatedAt: Date;
        code: string;
    }>;
    findAll(): Promise<({
        users: {
            id: string;
            fullName: string;
        }[];
        _count: {
            complaints: number;
            users: number;
        };
    } & {
        id: string;
        name: string;
        description: string | null;
        headId: string | null;
        phone: string | null;
        email: string | null;
        officeHours: string | null;
        emergencyContact: string | null;
        createdAt: Date;
        updatedAt: Date;
        code: string;
    })[]>;
    findOne(id: string): Promise<{
        slas: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            departmentId: string;
            priority: import(".prisma/client").$Enums.Priority;
            resolutionTime: number;
            escalationTime: number;
        }[];
        users: {
            id: string;
            email: string | null;
            createdAt: Date;
            updatedAt: Date;
            departmentId: string | null;
            phoneNumber: string;
            fullName: string;
            role: import(".prisma/client").$Enums.Role;
            password: string | null;
            wardNumber: number | null;
            isActive: boolean;
            lastAssignedAt: Date | null;
        }[];
    } & {
        id: string;
        name: string;
        description: string | null;
        headId: string | null;
        phone: string | null;
        email: string | null;
        officeHours: string | null;
        emergencyContact: string | null;
        createdAt: Date;
        updatedAt: Date;
        code: string;
    }>;
    update(id: string, updateDepartmentDto: UpdateDepartmentDto): Promise<{
        id: string;
        name: string;
        description: string | null;
        headId: string | null;
        phone: string | null;
        email: string | null;
        officeHours: string | null;
        emergencyContact: string | null;
        createdAt: Date;
        updatedAt: Date;
        code: string;
    }>;
    remove(id: string): Promise<{
        id: string;
        name: string;
        description: string | null;
        headId: string | null;
        phone: string | null;
        email: string | null;
        officeHours: string | null;
        emergencyContact: string | null;
        createdAt: Date;
        updatedAt: Date;
        code: string;
    }>;
}
