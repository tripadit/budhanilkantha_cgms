import { PrismaService } from '../../common/services/prisma.service';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
export declare class UserService {
    private prisma;
    constructor(prisma: PrismaService);
    create(dto: CreateUserDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        phoneNumber: string;
        email: string | null;
        fullName: string;
        role: import(".prisma/client").$Enums.Role;
        password: string | null;
        wardNumber: number | null;
        lastAssignedAt: Date | null;
    }>;
    findAll(): Promise<({
        department: {
            id: string;
            name: string;
            description: string | null;
            headId: string | null;
            createdAt: Date;
            updatedAt: Date;
            code: string;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        phoneNumber: string;
        email: string | null;
        fullName: string;
        role: import(".prisma/client").$Enums.Role;
        password: string | null;
        wardNumber: number | null;
        lastAssignedAt: Date | null;
    })[]>;
    findOne(id: string): Promise<{
        department: {
            id: string;
            name: string;
            description: string | null;
            headId: string | null;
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
            latitude: number | null;
            longitude: number | null;
            citizenId: string;
            officerId: string | null;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        phoneNumber: string;
        email: string | null;
        fullName: string;
        role: import(".prisma/client").$Enums.Role;
        password: string | null;
        wardNumber: number | null;
        lastAssignedAt: Date | null;
    }>;
    findByPhoneNumber(phoneNumber: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        phoneNumber: string;
        email: string | null;
        fullName: string;
        role: import(".prisma/client").$Enums.Role;
        password: string | null;
        wardNumber: number | null;
        lastAssignedAt: Date | null;
    } | null>;
    findOfficers(): Promise<{
        department: {
            name: string;
        } | null;
        id: string;
        departmentId: string | null;
        fullName: string;
    }[]>;
    update(id: string, dto: UpdateUserDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        phoneNumber: string;
        email: string | null;
        fullName: string;
        role: import(".prisma/client").$Enums.Role;
        password: string | null;
        wardNumber: number | null;
        lastAssignedAt: Date | null;
    }>;
    remove(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        phoneNumber: string;
        email: string | null;
        fullName: string;
        role: import(".prisma/client").$Enums.Role;
        password: string | null;
        wardNumber: number | null;
        lastAssignedAt: Date | null;
    }>;
}
