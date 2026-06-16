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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SlaConfigResponseDto = exports.UpdateDepartmentSlaDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class UpdateDepartmentSlaDto {
    targetHours;
    warningHours;
    escalationHours;
    isActive;
}
exports.UpdateDepartmentSlaDto = UpdateDepartmentSlaDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 72 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", Number)
], UpdateDepartmentSlaDto.prototype, "targetHours", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 48 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", Number)
], UpdateDepartmentSlaDto.prototype, "warningHours", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 96 }),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", Number)
], UpdateDepartmentSlaDto.prototype, "escalationHours", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: true }),
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpdateDepartmentSlaDto.prototype, "isActive", void 0);
class SlaConfigResponseDto {
    departmentId;
    departmentName;
    targetHours;
    warningHours;
    escalationHours;
    isActive;
}
exports.SlaConfigResponseDto = SlaConfigResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SlaConfigResponseDto.prototype, "departmentId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], SlaConfigResponseDto.prototype, "departmentName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SlaConfigResponseDto.prototype, "targetHours", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SlaConfigResponseDto.prototype, "warningHours", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], SlaConfigResponseDto.prototype, "escalationHours", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Boolean)
], SlaConfigResponseDto.prototype, "isActive", void 0);
//# sourceMappingURL=sla.dto.js.map