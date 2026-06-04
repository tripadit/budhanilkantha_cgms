export class WhatsAppTemplates {
  static loginOtp(templateName: string, to: string, otp: string) {
    const template: any = {
      name: templateName,
      language: { code: 'en_US' },
    };

    // Meta's hello_world template does not accept any components/parameters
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

  static complaintAssigned(
    templateName: string,
    to: string,
    data: {
      officerName: string;
      category: string;
      complaintId: string;
      priority: string;
      link: string;
    },
  ) {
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

  static statusUpdate(
    templateName: string,
    to: string,
    data: { complaintId: string; status: string; updatedAt: string },
  ) {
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
