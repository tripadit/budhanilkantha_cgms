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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AiRoutingListener_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiRoutingListener = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
let AiRoutingListener = AiRoutingListener_1 = class AiRoutingListener {
    routingQueue;
    logger = new common_1.Logger(AiRoutingListener_1.name);
    constructor(routingQueue) {
        this.routingQueue = routingQueue;
    }
    async handleComplaintCreated(payload) {
        this.logger.log(`Received complaint.created event for ${payload.complaintId}. Adding to queue.`);
        await this.routingQueue.add('analyze-routing', {
            complaintId: payload.complaintId,
        }, {
            attempts: 3,
            backoff: {
                type: 'exponential',
                delay: 5000,
            },
            removeOnComplete: true,
        });
    }
};
exports.AiRoutingListener = AiRoutingListener;
__decorate([
    (0, event_emitter_1.OnEvent)('complaint.created'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AiRoutingListener.prototype, "handleComplaintCreated", null);
exports.AiRoutingListener = AiRoutingListener = AiRoutingListener_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, bullmq_1.InjectQueue)('routing-queue')),
    __metadata("design:paramtypes", [bullmq_2.Queue])
], AiRoutingListener);
//# sourceMappingURL=ai-routing.listener.js.map