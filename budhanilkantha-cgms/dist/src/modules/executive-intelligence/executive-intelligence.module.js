"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExecutiveIntelligenceModule = void 0;
const common_1 = require("@nestjs/common");
const executive_intelligence_service_1 = require("./executive-intelligence.service");
const executive_intelligence_controller_1 = require("./executive-intelligence.controller");
let ExecutiveIntelligenceModule = class ExecutiveIntelligenceModule {
};
exports.ExecutiveIntelligenceModule = ExecutiveIntelligenceModule;
exports.ExecutiveIntelligenceModule = ExecutiveIntelligenceModule = __decorate([
    (0, common_1.Module)({
        imports: [],
        controllers: [executive_intelligence_controller_1.ExecutiveIntelligenceController],
        providers: [executive_intelligence_service_1.ExecutiveIntelligenceService],
        exports: [executive_intelligence_service_1.ExecutiveIntelligenceService],
    })
], ExecutiveIntelligenceModule);
//# sourceMappingURL=executive-intelligence.module.js.map