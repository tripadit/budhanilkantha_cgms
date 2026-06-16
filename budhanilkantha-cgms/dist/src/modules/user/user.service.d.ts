import { PrismaService } from '../../common/services/prisma.service';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
export declare class UserService {
    private prisma;
    constructor(prisma: PrismaService);
    create(dto: CreateUserDto): Promise<{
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
    findAll(filters?: {
        role?: any;
        departmentId?: string;
        isActive?: boolean;
    }): Promise<({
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
    findByPhoneNumber(phoneNumber: string): Promise<{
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
    } | null>;
    findOfficers(): Promise<{
        department: {
            name: string;
        } | null;
        id: string;
        departmentId: string | null;
        fullName: string;
        role: import(".prisma/client").$Enums.Role;
    }[]>;
    update(id: string, dto: UpdateUserDto): Promise<{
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
