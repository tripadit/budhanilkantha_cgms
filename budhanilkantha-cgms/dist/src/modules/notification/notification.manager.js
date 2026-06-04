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
var NotificationManager_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationManager = void 0;
const common_1 = require("@nestjs/common");
const whatsapp_provider_1 = require("./providers/whatsapp.provider");
const notification_log_service_1 = require("./notification-log.service");
let NotificationManager = NotificationManager_1 = class NotificationManager {
    whatsappProvider;
    logService;
    logger = new common_1.Logger(NotificationManager_1.name);
    providers = [];
    constructor(whatsappProvider, logService) {
        this.whatsappProvider = whatsappProvider;
        this.logService = logService;
        this.providers.push(whatsappProvider);
    }
    async send(channel, recipient, event, payload) {
        const provider = this.providers.find((p) => p.getName() === channel);
        if (!provider) {
            this.logger.error(`No provider found for channel: ${channel}`);
            return;
        }
        const logEntry = await this.logService.log({
            complaintId: event.complaintId,
            recipientPhone: recipient.phone || '',
            recipientType: recipient.type,
            eventType: event.type,
            channel,
            status: 'PENDING',
        });
        try {
            const response = await provider.send(payload);
            await this.logService.updateStatus(logEntry.id, 'SUCCESS', response);
            return response;
        }
        catch (error) {
            await this.logService.updateStatus(logEntry.id, 'FAILED', error.response?.data, error.response?.data?.error?.message || error.message);
            throw error;
        }
    }
};
exports.NotificationManager = NotificationManager;
exports.NotificationManager = NotificationManager = NotificationManager_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [whatsapp_provider_1.WhatsAppProvider,
        notification_log_service_1.NotificationLogService])
], NotificationManager);
//# sourceMappingURL=notification.manager.js.map