import { Role } from '@prisma/client';
export declare class CreateUserDto {
    phoneNumber: string;
    email?: string;
    fullName: string;
    role?: Role;
    wardNumber?: number;
    departmentId?: string;
}
export declare class UpdateUserDto extends CreateUserDto {
}
