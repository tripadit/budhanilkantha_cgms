"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const event_emitter_1 = require("@nestjs/event-emitter");
const bullmq_1 = require("@nestjs/bullmq");
const throttler_1 = require("@nestjs/throttler");
const core_1 = require("@nestjs/core");
const common_module_1 = require("./common/common.module");
const auth_module_1 = require("./modules/auth/auth.module");
const user_module_1 = require("./modules/user/user.module");
const complaint_module_1 = require("./modules/complaint/complaint.module");
const department_module_1 = require("./modules/department/department.module");
const notification_module_1 = require("./modules/notification/notification.module");
const ai_routing_module_1 = require("./modules/ai-routing/ai-routing.module");
const sla_module_1 = require("./modules/sla/sla.module");
const performance_module_1 = require("./modules/performance/performance.module");
const ai_copilot_module_1 = require("./modules/ai-copilot/ai-copilot.module");
const knowledge_base_module_1 = require("./modules/knowledge-base/knowledge-base.module");
const executive_intelligence_module_1 = require("./modules/executive-intelligence/executive-intelligence.module");
const path_1 = require("path");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: (0, path_1.join)(__dirname, '..', '.env'),
            }),
            throttler_1.ThrottlerModule.forRoot([{
                    ttl: 60000,
                    limit: 60,
                }]),
            event_emitter_1.EventEmitterModule.forRoot(),
            bullmq_1.BullModule.forRootAsync({
                imports: [config_1.ConfigModule],
                useFactory: async (configService) => ({
                    connection: {
                        host: configService.get('REDIS_HOST', 'localhost'),
                        port: configService.get('REDIS_PORT', 6379),
                    },
                }),
                inject: [config_1.ConfigService],
            }),
            common_module_1.CommonModule,
            auth_module_1.AuthModule,
            user_module_1.UserModule,
            complaint_module_1.ComplaintModule,
            department_module_1.DepartmentModule,
            notification_module_1.NotificationModule,
            ai_routing_module_1.AiRoutingModule,
            sla_module_1.SlaModule,
            performance_module_1.PerformanceModule,
            ai_copilot_module_1.AiCopilotModule,
            knowledge_base_module_1.KnowledgeBaseModule,
            executive_intelligence_module_1.ExecutiveIntelligenceModule,
        ],
        providers: [
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map