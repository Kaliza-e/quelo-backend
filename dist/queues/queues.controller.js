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
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueuesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const queues_service_1 = require("./queues.service");
const queue_dto_1 = require("./dto/queue.dto");
const optional_jwt_auth_guard_1 = require("../common/guards/optional-jwt-auth.guard");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
let QueuesController = class QueuesController {
    service;
    constructor(service) {
        this.service = service;
    }
    joinQueue(dto, user) {
        return this.service.joinQueue(dto, user);
    }
    getMyTickets(user) {
        return this.service.getMyTickets(user);
    }
    getInstitutionQueue(institutionId) {
        return this.service.getInstitutionQueue(institutionId);
    }
    getLiveServiceQueue(serviceId) {
        return this.service.getLiveServiceQueue(serviceId);
    }
    callNext(serviceId, dto) {
        return this.service.callNext(serviceId, dto?.counterName || 'Counter 1');
    }
    updateStatus(ticketId, dto) {
        return this.service.updateTicketStatus(ticketId, dto);
    }
    cancelTicket(ticketId) {
        return this.service.cancelTicket(ticketId);
    }
};
exports.QueuesController = QueuesController;
__decorate([
    (0, common_1.Post)('join'),
    (0, common_1.UseGuards)(optional_jwt_auth_guard_1.OptionalJwtAuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [queue_dto_1.JoinQueueDto, Object]),
    __metadata("design:returntype", void 0)
], QueuesController.prototype, "joinQueue", null);
__decorate([
    (0, common_1.Get)('my-tickets'),
    (0, common_1.UseGuards)(optional_jwt_auth_guard_1.OptionalJwtAuthGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], QueuesController.prototype, "getMyTickets", null);
__decorate([
    (0, common_1.Get)('institution/:institutionId'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN'),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Param)('institutionId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], QueuesController.prototype, "getInstitutionQueue", null);
__decorate([
    (0, common_1.Get)('service/:serviceId/live'),
    __param(0, (0, common_1.Param)('serviceId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], QueuesController.prototype, "getLiveServiceQueue", null);
__decorate([
    (0, common_1.Post)('service/:serviceId/call-next'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN'),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Param)('serviceId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, queue_dto_1.CallNextDto]),
    __metadata("design:returntype", void 0)
], QueuesController.prototype, "callNext", null);
__decorate([
    (0, common_1.Put)(':ticketId/status'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN'),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Param)('ticketId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, queue_dto_1.UpdateTicketStatusDto]),
    __metadata("design:returntype", void 0)
], QueuesController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Delete)(':ticketId/cancel'),
    (0, common_1.UseGuards)(optional_jwt_auth_guard_1.OptionalJwtAuthGuard),
    __param(0, (0, common_1.Param)('ticketId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], QueuesController.prototype, "cancelTicket", null);
exports.QueuesController = QueuesController = __decorate([
    (0, swagger_1.ApiTags)('Quelo SmartQueue'),
    (0, common_1.Controller)('quelo/queues'),
    __metadata("design:paramtypes", [queues_service_1.QueuesService])
], QueuesController);
//# sourceMappingURL=queues.controller.js.map