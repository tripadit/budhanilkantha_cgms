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
exports.SubmitFeedbackDto = exports.VerifyResolutionDto = exports.AddEvidenceDto = exports.UpdateComplaintStatusDto = exports.CreateComplaintDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const class_transformer_1 = require("class-transformer");
class CreateComplaintDto {
    title;
    description;
    category;
    wardNumber;
    location;
    latitude;
    longitude;
    priority;
}
exports.CreateComplaintDto = CreateComplaintDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Pothole on Main Road' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateComplaintDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'There is a large pothole near the ward office.' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateComplaintDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Road' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateComplaintDto.prototype, "category", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 4 }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], CreateComplaintDto.prototype, "wardNumber", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Near Ward 4 Office' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateComplaintDto.prototype, "location", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 27.7695, required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_transformer_1.Type)(() => Number),
    __metadata("design:type", Number)
], CreateComplaintDto.prototype, "latitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 85.3582, required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_transformer_1.Type)(() => Number),
    __metadata("design:type", Number)
], CreateComplaintDto.prototype, "longitude", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.Priority, example: client_1.Priority.MEDIUM }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], CreateComplaintDto.prototype, "priority", void 0);
class UpdateComplaintStatusDto {
    status;
    comment;
    officerId;
    departmentId;
}
exports.UpdateComplaintStatusDto = UpdateComplaintStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'ASSIGNED' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateComplaintStatusDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Assigned to Public Works department for repair.' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateComplaintStatusDto.prototype, "comment", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'uuid-of-officer' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateComplaintStatusDto.prototype, "officerId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'uuid-of-department' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdateComplaintStatusDto.prototype, "departmentId", void 0);
class AddEvidenceDto {
    caption;
}
exports.AddEvidenceDto = AddEvidenceDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Repair completed. New asphalt laid.' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], AddEvidenceDto.prototype, "caption", void 0);
class VerifyResolutionDto {
    status;
    comment;
}
exports.VerifyResolutionDto = VerifyResolutionDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'ACCEPTED', enum: ['ACCEPTED', 'REJECTED'] }),
    (0, class_validator_1.IsEnum)(['ACCEPTED', 'REJECTED']),
    __metadata("design:type", String)
], VerifyResolutionDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Looks good, thank you.' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], VerifyResolutionDto.prototype, "comment", void 0);
class SubmitFeedbackDto {
    rating;
    comment;
}
exports.SubmitFeedbackDto = SubmitFeedbackDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 5, minimum: 1, maximum: 5 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(5),
    (0, class_transformer_1.Type)(() => Number),
    __metadata("design:type", Number)
], SubmitFeedbackDto.prototype, "rating", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Great service.' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], SubmitFeedbackDto.prototype, "comment", void 0);
//# sourceMappingURL=complaint.dto.js.map