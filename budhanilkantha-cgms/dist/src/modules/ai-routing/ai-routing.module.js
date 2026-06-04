"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiRoutingModule = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("@nestjs/bullmq");
const ai_routing_service_1 = require("./ai-routing.service");
const admin_routing_service_1 = require("./admin-routing.service");
const officer_assignment_service_1 = require("./officer-assignment.service");
const routing_processor_1 = require("./routing.processor");
const ai_routing_listener_1 = require("./ai-routing.listener");
const admin_routing_controller_1 = require("./admin-routing.controller");
const auth_module_1 = require("../auth/auth.module");
let AiRoutingModule = class AiRoutingModule {
};
exports.AiRoutingModule = AiRoutingModule;
exports.AiRoutingModule = AiRoutingModule = __decorate([
    (0, common_1.Module)({
        imports: [
            auth_module_1.AuthModule,
            bullmq_1.BullModule.registerQueue({
                name: 'routing-queue',
            }),
        ],
        controllers: [admin_routing_controller_1.AdminRoutingController],
        providers: [
            ai_routing_service_1.AiRoutingService,
            admin_routing_service_1.AdminRoutingService,
            officer_assignment_service_1.OfficerAssignmentService,
            routing_processor_1.RoutingProcessor,
            ai_routing_listener_1.AiRoutingListener,
        ],
        exports: [ai_routing_service_1.AiRoutingService, admin_routing_service_1.AdminRoutingService],
    })
], AiRoutingModule);
//# sourceMappingURL=ai-routing.module.js.map