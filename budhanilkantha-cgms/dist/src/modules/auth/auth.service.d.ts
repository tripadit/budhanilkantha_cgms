import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { RedisService } from '../../common/services/redis.service';
import { LoginDto, VerifyOtpDto } from './dto/auth.dto';
import { NotificationManager } from '../notification/notification.manager';
import { ConfigService } from '@nestjs/config';
export declare class AuthService {
    private userService;
    private jwtService;
    private redisService;
    private notificationManager;
    private configService;
    constructor(userService: UserService, jwtService: JwtService, redisService: RedisService, notificationManager: NotificationManager, configService: ConfigService);
    login(dto: LoginDto): Promise<{
        message: string;
    }>;
    verifyOtp(dto: VerifyOtpDto): Promise<{
        access_token: string;
        user: {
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
        };
    }>;
}
