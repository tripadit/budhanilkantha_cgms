import { AuthService } from './auth.service';
import { LoginDto, VerifyOtpDto } from './dto/auth.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(loginDto: LoginDto): Promise<{
        message: string;
    }>;
    verifyOtp(verifyOtpDto: VerifyOtpDto): Promise<{
        access_token: string;
        user: {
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
        };
    }>;
}
