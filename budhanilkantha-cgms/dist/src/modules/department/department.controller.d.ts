import { DepartmentService } from './department.service';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto/department.dto';
export declare class DepartmentController {
    private readonly departmentService;
    constructor(departmentService: DepartmentService);
    create(createDepartmentDto: CreateDepartmentDto): Promise<{
        id: string;
        name: string;
        code: string;
        description: string | null;
        headId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findAll(): Promise<({
        _count: {
            users: number;
            complaints: number;
        };
    } & {
        id: string;
        name: string;
        code: string;
        description: string | null;
        headId: string | null;
        createdAt: Date;
        updatedAt: Date;
    })[]>;
    findOne(id: string): Promise<{
        users: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            phoneNumber: string;
            email: string | null;
            fullName: string;
            role: import(".prisma/client").$Enums.Role;
            password: string | null;
            wardNumber: number | null;
            departmentId: string | null;
            lastAssignedAt: Date | null;
        }[];
        slas: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            departmentId: string;
            priority: import(".prisma/client").$Enums.Priority;
            resolutionTime: number;
            escalationTime: number;
        }[];
    } & {
        id: string;
        name: string;
        code: string;
        description: string | null;
        headId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    update(id: string, updateDepartmentDto: UpdateDepartmentDto): Promise<{
        id: string;
        name: string;
        code: string;
        description: string | null;
        headId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    remove(id: string): Promise<{
        id: string;
        name: string;
        code: string;
        description: string | null;
        headId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
