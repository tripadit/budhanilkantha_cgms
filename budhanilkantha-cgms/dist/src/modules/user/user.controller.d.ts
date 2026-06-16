import { UserService } from './user.service';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { Role } from '@prisma/client';
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    create(createUserDto: CreateUserDto): Promise<{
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
    }>;
    findAll(role?: Role, departmentId?: string, isActive?: string): Promise<({
        department: {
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
        } | null;
    } & {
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
    })[]>;
    findOfficers(): Promise<{
        department: {
            name: string;
        } | null;
        id: string;
        departmentId: string | null;
        fullName: string;
        role: import(".prisma/client").$Enums.Role;
    }[]>;
    findOne(id: string): Promise<{
        department: {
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
        } | null;
        complaints: {
            id: string;
            description: string;
            createdAt: Date;
            updatedAt: Date;
            departmentId: string | null;
            wardNumber: number | null;
            trackingNumber: string;
            title: string;
            status: import(".prisma/client").$Enums.ComplaintStatus;
            priority: import(".prisma/client").$Enums.Priority;
            category: string;
            location: string | null;
            slaDeadline: Date | null;
            slaStatus: import(".prisma/client").$Enums.SlaStatus;
            slaBreachedAt: Date | null;
            publicToken: string | null;
            verificationStatus: string | null;
            verifiedAt: Date | null;
            latitude: number | null;
            longitude: number | null;
            citizenId: string;
            officerId: string | null;
        }[];
    } & {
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
    }>;
    update(id: string, updateUserDto: UpdateUserDto): Promise<{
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
    }>;
    toggleActivation(id: string): Promise<{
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
    }>;
    resetPassword(id: string): Promise<{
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
    }>;
    remove(id: string): Promise<{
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
    }>;
}
