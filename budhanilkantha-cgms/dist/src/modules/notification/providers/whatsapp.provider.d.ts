import { ConfigService } from '@nestjs/config';
import { NotificationProvider } from '../interfaces/notification-provider.interface';
export declare class WhatsAppProvider implements NotificationProvider {
    private configService;
    private readonly logger;
    private readonly accessToken;
    private readonly phoneNumberId;
    private readonly apiVersion;
    constructor(configService: ConfigService);
    getName(): string;
    send(payload: any): Promise<any>;
}
