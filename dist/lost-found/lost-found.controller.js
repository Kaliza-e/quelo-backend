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
exports.LostFoundController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const lost_found_service_1 = require("./lost-found.service");
const lost_found_dto_1 = require("./dto/lost-found.dto");
const optional_jwt_auth_guard_1 = require("../common/guards/optional-jwt-auth.guard");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../common/guards/roles.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
let LostFoundController = class LostFoundController {
    service;
    constructor(service) {
        this.service = service;
    }
    getItems(type, category, institutionId, q) {
        return this.service.getItems({
            type,
            category,
            institutionId: institutionId ? Number(institutionId) : undefined,
            q,
        });
    }
    getItemById(id) {
        return this.service.getItemById(id);
    }
    reportItem(dto, user) {
        return this.service.reportItem(dto, user);
    }
    getMyItems(user) {
        return this.service.getMyItems(user);
    }
    submitClaim(itemId, dto, user) {
        return this.service.submitClaim(itemId, dto, user);
    }
    getMyClaims(user) {
        return this.service.getMyClaims(user);
    }
    getInstitutionClaims(institutionId) {
        return this.service.getInstitutionClaims(institutionId);
    }
    getAllClaims() {
        return this.service.getAllClaims();
    }
    reviewClaim(claimId, dto, user) {
        return this.service.reviewClaim(claimId, dto, user);
    }
};
exports.LostFoundController = LostFoundController;
__decorate([
    (0, common_1.Get)('items'),
    __param(0, (0, common_1.Query)('type')),
    __param(1, (0, common_1.Query)('category')),
    __param(2, (0, common_1.Query)('institutionId')),
    __param(3, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], LostFoundController.prototype, "getItems", null);
__decorate([
    (0, common_1.Get)('items/:id'),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], LostFoundController.prototype, "getItemById", null);
__decorate([
    (0, common_1.Post)('items'),
    (0, common_1.UseGuards)(optional_jwt_auth_guard_1.OptionalJwtAuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [lost_found_dto_1.ReportItemDto, Object]),
    __metadata("design:returntype", void 0)
], LostFoundController.prototype, "reportItem", null);
__decorate([
    (0, common_1.Get)('my-items'),
    (0, common_1.UseGuards)(optional_jwt_auth_guard_1.OptionalJwtAuthGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], LostFoundController.prototype, "getMyItems", null);
__decorate([
    (0, common_1.Post)('items/:itemId/claims'),
    (0, common_1.UseGuards)(optional_jwt_auth_guard_1.OptionalJwtAuthGuard),
    __param(0, (0, common_1.Param)('itemId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, lost_found_dto_1.SubmitClaimDto, Object]),
    __metadata("design:returntype", void 0)
], LostFoundController.prototype, "submitClaim", null);
__decorate([
    (0, common_1.Get)('my-claims'),
    (0, common_1.UseGuards)(optional_jwt_auth_guard_1.OptionalJwtAuthGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], LostFoundController.prototype, "getMyClaims", null);
__decorate([
    (0, common_1.Get)('institution/:institutionId/claims'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN'),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Param)('institutionId', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], LostFoundController.prototype, "getInstitutionClaims", null);
__decorate([
    (0, common_1.Get)('claims'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN'),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LostFoundController.prototype, "getAllClaims", null);
__decorate([
    (0, common_1.Put)('claims/:claimId/review'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN'),
    (0, swagger_1.ApiBearerAuth)(),
    __param(0, (0, common_1.Param)('claimId', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, lost_found_dto_1.ReviewClaimDto, Object]),
    __metadata("design:returntype", void 0)
], LostFoundController.prototype, "reviewClaim", null);
exports.LostFoundController = LostFoundController = __decorate([
    (0, swagger_1.ApiTags)('Quelo Lost & Found'),
    (0, common_1.Controller)('quelo/lost-found'),
    __metadata("design:paramtypes", [lost_found_service_1.LostFoundService])
], LostFoundController);
//# sourceMappingURL=lost-found.controller.js.map