import { WhatsAppProvider } from './providers/whatsapp.provider';
import { NotificationLogService } from './notification-log.service';
export declare class NotificationManager {
    private whatsappProvider;
    private logService;
    private readonly logger;
    private readonly providers;
    constructor(whatsappProvider: WhatsAppProvider, logService: NotificationLogService);
    send(channel: 'WHATSAPP' | 'SMS' | 'EMAIL', recipient: {
        phone?: string;
        email?: string;
        type: 'CITIZEN' | 'OFFICER';
    }, event: {
        type: string;
        complaintId?: string;
    }, payload: any): Promise<any>;
}
