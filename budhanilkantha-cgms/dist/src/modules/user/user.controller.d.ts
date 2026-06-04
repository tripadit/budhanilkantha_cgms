import { UserService } from './user.service';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    create(createUserDto: CreateUserDto): Promise<{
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
    }>;
    findAll(): Promise<({
        department: {
            id: string;
            name: string;
            code: string;
            description: string | null;
            headId: string | null;
            createdAt: Date;
            updatedAt: Date;
        } | null;
    } & {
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
    })[]>;
    findOfficers(): Promise<{
        id: string;
        department: {
            name: string;
        } | null;
        fullName: string;
        departmentId: string | null;
    }[]>;
    findOne(id: string): Promise<{
        complaints: {
            id: string;
            description: string;
            createdAt: Date;
            updatedAt: Date;
            wardNumber: number | null;
            departmentId: string | null;
            title: string;
            status: import(".prisma/client").$Enums.ComplaintStatus;
            trackingNumber: string;
            priority: import(".prisma/client").$Enums.Priority;
            citizenId: string;
            officerId: string | null;
            category: string;
            location: string | null;
        }[];
        department: {
            id: string;
            name: string;
            code: string;
            description: string | null;
            headId: string | null;
            createdAt: Date;
            updatedAt: Date;
        } | null;
    } & {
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
    }>;
    update(id: string, updateUserDto: UpdateUserDto): Promise<{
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
    }>;
    remove(id: string): Promise<{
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
    }>;
}
