"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const user_service_1 = require("../user/user.service");
const redis_service_1 = require("../../common/services/redis.service");
const notification_manager_1 = require("../notification/notification.manager");
const whatsapp_templates_1 = require("../notification/templates/whatsapp.templates");
const config_1 = require("@nestjs/config");
let AuthService = class AuthService {
    userService;
    jwtService;
    redisService;
    notificationManager;
    configService;
    constructor(userService, jwtService, redisService, notificationManager, configService) {
        this.userService = userService;
        this.jwtService = jwtService;
        this.redisService = redisService;
        this.notificationManager = notificationManager;
        this.configService = configService;
    }
    async login(dto) {
        const otp = '123456';
        console.log(`[MOCK OTP] For ${dto.phoneNumber}: ${otp}`);
        await this.redisService.set(`otp:${dto.phoneNumber}`, otp, 300);
        let whatsappNumber = dto.phoneNumber;
        if (whatsappNumber.length === 10 && whatsappNumber.startsWith('9')) {
            whatsappNumber = `977${whatsappNumber}`;
        }
        try {
            const templateName = this.configService.get('WHATSAPP_TEMPLATE_LOGIN_OTP') ||
                'login_otp';
            const whatsappPayload = whatsapp_templates_1.WhatsAppTemplates.loginOtp(templateName, whatsappNumber, otp);
            await this.notificationManager.send('WHATSAPP', { phone: whatsappNumber, type: 'CITIZEN' }, { type: 'LOGIN_OTP' }, whatsappPayload);
        }
        catch (error) {
            console.error('Failed to send WhatsApp OTP:', error.message);
        }
        return { message: 'OTP sent to your WhatsApp number (Mock: 123456)' };
    }
    async verifyOtp(dto) {
        const storedOtp = await this.redisService.get(`otp:${dto.phoneNumber}`);
        if (!storedOtp || storedOtp !== dto.otp) {
            throw new common_1.UnauthorizedException('Invalid or expired OTP');
        }
        let user = await this.userService.findByPhoneNumber(dto.phoneNumber);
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
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [user_service_1.UserService,
        jwt_1.JwtService,
        redis_service_1.RedisService,
        notification_manager_1.NotificationManager,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map