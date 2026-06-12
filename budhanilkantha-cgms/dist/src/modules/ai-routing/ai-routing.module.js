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
const deterministic_routing_service_1 = require("./deterministic-routing.service");
const routing_metrics_service_1 = require("./services/routing-metrics.service");
const routing_metrics_controller_1 = require("./controllers/routing-metrics.controller");
const drift_detection_service_1 = require("./services/drift-detection.service");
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
        controllers: [admin_routing_controller_1.AdminRoutingController, routing_metrics_controller_1.RoutingMetricsController],
        providers: [
            ai_routing_service_1.AiRoutingService,
            admin_routing_service_1.AdminRoutingService,
            officer_assignment_service_1.OfficerAssignmentService,
            routing_processor_1.RoutingProcessor,
            ai_routing_listener_1.AiRoutingListener,
            deterministic_routing_service_1.DeterministicRoutingService,
            routing_metrics_service_1.RoutingMetricsService,
            drift_detection_service_1.DriftDetectionService,
        ],
        exports: [ai_routing_service_1.AiRoutingService, admin_routing_service_1.AdminRoutingService, deterministic_routing_service_1.DeterministicRoutingService, routing_metrics_service_1.RoutingMetricsService, drift_detection_service_1.DriftDetectionService],
    })
], AiRoutingModule);
//# sourceMappingURL=ai-routing.module.js.map