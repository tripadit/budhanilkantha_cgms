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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var WhatsAppProvider_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppProvider = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
let WhatsAppProvider = WhatsAppProvider_1 = class WhatsAppProvider {
    configService;
    logger = new common_1.Logger(WhatsAppProvider_1.name);
    accessToken;
    phoneNumberId;
    apiVersion;
    constructor(configService) {
        this.configService = configService;
        this.accessToken =
            this.configService.get('WHATSAPP_ACCESS_TOKEN') || '';
        this.phoneNumberId =
            this.configService.get('WHATSAPP_PHONE_NUMBER_ID') || '';
        this.apiVersion = this.configService.get('WHATSAPP_API_VERSION', 'v20.0');
        this.logger.log(`WhatsApp Provider initialized. Token length: ${this.accessToken.length}, Phone ID: ${this.phoneNumberId}, API Version: ${this.apiVersion}`);
        if (!this.accessToken || !this.phoneNumberId) {
            this.logger.error('WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_NUMBER_ID is not defined in environment variables.');
        }
    }
    getName() {
        return 'WHATSAPP';
    }
    async send(payload) {
        if (!this.accessToken || !this.phoneNumberId) {
            throw new Error('WhatsApp configuration missing');
        }
        const url = `https://graph.facebook.com/${this.apiVersion}/${this.phoneNumberId}/messages`;
        const maxRetries = 3;
        let lastError;
        for (let i = 0; i < maxRetries; i++) {
            try {
                this.logger.log(`Sending WhatsApp message to ${payload.to} (Attempt ${i + 1}) using URL: ${url}`);
                const response = await axios_1.default.post(url, {
                    messaging_product: 'whatsapp',
                    ...payload,
                }, {
                    headers: {
                        Authorization: `Bearer ${this.accessToken}`,
                        'Content-Type': 'application/json',
                    },
                });
                return response.data;
            }
            catch (error) {
                lastError = error;
                this.logger.warn(`Attempt ${i + 1} failed: ${error.response?.data?.error?.message || error.message}`);
                if (i < maxRetries - 1) {
                    await new Promise((resolve) => setTimeout(resolve, 1000 * (i + 1)));
                }
            }
        }
        this.logger.error(`Failed to send WhatsApp message after ${maxRetries} attempts.`);
        throw lastError;
    }
};
exports.WhatsAppProvider = WhatsAppProvider;
exports.WhatsAppProvider = WhatsAppProvider = WhatsAppProvider_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], WhatsAppProvider);
//# sourceMappingURL=whatsapp.provider.js.map