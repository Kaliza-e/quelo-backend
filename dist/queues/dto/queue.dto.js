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
exports.CallNextDto = exports.UpdateTicketStatusDto = exports.JoinQueueDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
class JoinQueueDto {
    serviceId;
    joinMode;
    guestName;
}
exports.JoinQueueDto = JoinQueueDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], JoinQueueDto.prototype, "serviceId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ default: 'REMOTE', enum: ['REMOTE', 'ONSITE'] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], JoinQueueDto.prototype, "joinMode", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], JoinQueueDto.prototype, "guestName", void 0);
class UpdateTicketStatusDto {
    status;
    counterName;
}
exports.UpdateTicketStatusDto = UpdateTicketStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['WAITING', 'CALLED', 'SERVING', 'COMPLETED', 'SKIPPED', 'CANCELLED'] }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateTicketStatusDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateTicketStatusDto.prototype, "counterName", void 0);
class CallNextDto {
    counterName;
}
exports.CallNextDto = CallNextDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ default: 'Counter 1' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CallNextDto.prototype, "counterName", void 0);
//# sourceMappingURL=queue.dto.js.map