import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { RedisService } from '../../common/services/redis.service';
import { LoginDto, VerifyOtpDto } from './dto/auth.dto';
import { NotificationManager } from '../notification/notification.manager';
import { WhatsAppTemplates } from '../notification/templates/whatsapp.templates';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private redisService: RedisService,
    private notificationManager: NotificationManager,
    private configService: ConfigService,
  ) {}

  async login(dto: LoginDto) {
    // Mock OTP: 123456
    const otp = '123456';
    console.log(`[MOCK OTP] For ${dto.phoneNumber}: ${otp}`);

    // Store OTP in Redis for 5 minutes
    await this.redisService.set(`otp:${dto.phoneNumber}`, otp, 300);

    // Sanitize phone number for WhatsApp (Ensure 977 prefix)
    let whatsappNumber = dto.phoneNumber;
    if (whatsappNumber.length === 10 && whatsappNumber.startsWith('9')) {
      whatsappNumber = `977${whatsappNumber}`;
    }

    // Send WhatsApp OTP
    try {
      const templateName =
        this.configService.get<string>('WHATSAPP_TEMPLATE_LOGIN_OTP') ||
        'login_otp';
      const whatsappPayload = WhatsAppTemplates.loginOtp(
        templateName,
        whatsappNumber,
        otp,
      );
      await this.notificationManager.send(
        'WHATSAPP',
        { phone: whatsappNumber, type: 'CITIZEN' },
        { type: 'LOGIN_OTP' },
        whatsappPayload,
      );
    } catch (error) {
      console.error('Failed to send WhatsApp OTP:', error.message);
      // We don't throw here to allow mock login to continue even if WhatsApp fails
    }

    return { message: 'OTP sent to your WhatsApp number (Mock: 123456)' };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const storedOtp = await this.redisService.get(`otp:${dto.phoneNumber}`);

    if (!storedOtp || storedOtp !== dto.otp) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    let user = await this.userService.findByPhoneNumber(dto.phoneNumber);

    // Auto-register if user doesn't exist (Citizen role)
    if (!user) {
      user = await this.userService.create({
        phoneNumber: dto.phoneNumber,
        fullName: 'New Citizen',
        role: 'CITIZEN',
      });
    }

    await this.redisService.del(`otp:${dto.phoneNumber}`);

    const payload = {
      sub: user.id,
      phoneNumber: user.phoneNumber,
      role: user.role,
    };
    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }
}
