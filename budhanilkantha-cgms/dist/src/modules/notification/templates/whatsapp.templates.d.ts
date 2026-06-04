export declare class WhatsAppTemplates {
    static loginOtp(templateName: string, to: string, otp: string): {
        to: string;
        type: string;
        template: any;
    };
    static complaintAssigned(templateName: string, to: string, data: {
        officerName: string;
        category: string;
        complaintId: string;
        priority: string;
        link: string;
    }): {
        to: string;
        type: string;
        template: {
            name: string;
            language: {
                code: string;
            };
            components: {
                type: string;
                parameters: {
                    type: string;
                    text: string;
                }[];
            }[];
        };
    };
    static statusUpdate(templateName: string, to: string, data: {
        complaintId: string;
        status: string;
        updatedAt: string;
    }): {
        to: string;
        type: string;
        template: {
            name: string;
            language: {
                code: string;
            };
            components: {
                type: string;
                parameters: {
                    type: string;
                    text: string;
                }[];
            }[];
        };
    };
}
