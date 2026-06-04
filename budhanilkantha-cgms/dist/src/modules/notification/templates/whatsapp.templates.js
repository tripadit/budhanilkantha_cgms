"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppTemplates = void 0;
class WhatsAppTemplates {
    static loginOtp(templateName, to, otp) {
        const template = {
            name: templateName,
            language: { code: 'en_US' },
        };
        if (templateName !== 'hello_world') {
            template.components = [
                {
                    type: 'body',
                    parameters: [{ type: 'text', text: otp }],
                },
            ];
        }
        return {
            to,
            type: 'template',
            template,
        };
    }
    static complaintAssigned(templateName, to, data) {
        return {
            to,
            type: 'template',
            template: {
                name: templateName,
                language: { code: 'en_US' },
                components: [
                    {
                        type: 'body',
                        parameters: [
                            { type: 'text', text: data.officerName },
                            { type: 'text', text: data.category },
                            { type: 'text', text: data.complaintId },
                            { type: 'text', text: data.priority },
                            { type: 'text', text: data.link },
                        ],
                    },
                ],
            },
        };
    }
    static statusUpdate(templateName, to, data) {
        return {
            to,
            type: 'template',
            template: {
                name: templateName,
                language: { code: 'en_US' },
                components: [
                    {
                        type: 'body',
                        parameters: [
                            { type: 'text', text: data.complaintId },
                            { type: 'text', text: data.status },
                            { type: 'text', text: data.updatedAt },
                        ],
                    },
                ],
            },
        };
    }
}
exports.WhatsAppTemplates = WhatsAppTemplates;
//# sourceMappingURL=whatsapp.templates.js.map