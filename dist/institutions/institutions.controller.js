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
exports.InstitutionsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const institutions_service_1 = require("./institutions.service");
const institution_dto_1 = require("./dto/institution.dto");
const optional_jwt_auth_guard_1 = require("../common/guards/optional-jwt-auth.guard");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
let InstitutionsController = class InstitutionsController {
    service;
    constructor(service) {
        this.service = service;
    }
    getApproved() {
        return this.service.getApproved();
    }
    getDetail(id) {
        return this.service.getDetail(id);
    }
    apply(dto, user) {
        return this.service.apply(dto, user);
    }
    getBranches(id) {
        return this.service.getBranches(id);
    }
    createBranch(id, dto) {
        return this.service.createBranch(id, dto);
    }
    deleteBranch(branchId) {
        return this.service.deleteBranch(branchId);
    }
    getServices(id) {
        return this.service.getServices(id);
    }
    createService(id, dto) {
        return this.service.createService(id, dto);
    }
    deleteService(serviceId) {
        return this.service.deleteService(serviceId);
    }
    getStats(id) {
        return this.service.getStats(id);
    }
};
exports.InstitutionsController = InstitutionsController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InstitutionsController.prototype, "getApproved", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], InstitutionsController.prototype, "getDetail", null);
__decorate([
    (0, common_1.Post)('apply'),
    (0, common_1.UseGuards)(optional_jwt_auth_guard_1.OptionalJwtAuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [institution_dto_1.ApplyInstitutionDto, Object]),
    __metadata("design:returntype", void 0)
], InstitutionsController.prototype, "apply", null);
__decorate([
    (0, common_1.Get)(':id/branches'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], InstitutionsController.prototype, "getBranches", null);
__decorate([
    (0, common_1.Post)(':id/branches'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('INSTITUTION_ADMIN', 'PLATFORM_ADMIN'),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, institution_dto_1.CreateBranchDto]),
    __metadata("design:returntype", void 0)
], InstitutionsController.prototype, "createBranch", null);
__decorate([
    (0, common_1.Delete)('branches/:branchId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('INSTITUTION_ADMIN', 'PLATFORM_ADMIN'),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Param)('branchId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], InstitutionsController.prototype, "deleteBranch", null);
__decorate([
    (0, common_1.Get)(':id/services'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], InstitutionsController.prototype, "getServices", null);
__decorate([
    (0, common_1.Post)(':id/services'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('INSTITUTION_ADMIN', 'PLATFORM_ADMIN'),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, institution_dto_1.CreateQueueServiceDto]),
    __metadata("design:returntype", void 0)
], InstitutionsController.prototype, "createService", null);
__decorate([
    (0, common_1.Delete)('services/:serviceId'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('INSTITUTION_ADMIN', 'PLATFORM_ADMIN'),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Param)('serviceId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], InstitutionsController.prototype, "deleteService", null);
__decorate([
    (0, common_1.Get)(':id/stats'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], InstitutionsController.prototype, "getStats", null);
exports.InstitutionsController = InstitutionsController = __decorate([
    (0, swagger_1.ApiTags)('Quelo Institutions'),
    (0, common_1.Controller)('quelo/institutions'),
    __metadata("design:paramtypes", [institutions_service_1.InstitutionsService])
], InstitutionsController);
//# sourceMappingURL=institutions.controller.js.map