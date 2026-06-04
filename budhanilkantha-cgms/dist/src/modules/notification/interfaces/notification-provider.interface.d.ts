export interface NotificationProvider {
    send(payload: any): Promise<any>;
    getName(): string;
}
