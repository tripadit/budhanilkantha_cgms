import { Queue } from 'bullmq';
export declare class AiRoutingListener {
    private routingQueue;
    private readonly logger;
    constructor(routingQueue: Queue);
    handleComplaintCreated(payload: {
        complaintId: string;
    }): Promise<void>;
}
