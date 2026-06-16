import { Role } from '@prisma/client';
export declare class CreateUserDto {
    phoneNumber: string;
    email?: string;
    fullName: string;
    role?: Role;
    wardNumber?: number;
    departmentId?: string;
    isActive?: boolean;
}
declare const UpdateUserDto_base: import("@nestjs/common").Type<Partial<CreateUserDto>>;
export declare class UpdateUserDto extends UpdateUserDto_base {
}
export {};
