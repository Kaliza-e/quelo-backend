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
exports.AuditService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
let AuditService = class AuditService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async log(params) {
        return this.prisma.quelo_audit_logs.create({
            data: {
                actor_email: params.actorEmail,
                actor_role: params.actorRole,
                action: params.action,
                target_type: params.targetType,
                target_id: params.targetId,
                details: params.details,
                timestamp: new Date(),
            },
        });
    }
    async getRecent(limit = 100) {
        const rows = await this.prisma.quelo_audit_logs.findMany({
            orderBy: { timestamp: 'desc' },
            take: limit,
        });
        return rows.map((r) => ({
            id: Number(r.id),
            actorEmail: r.actor_email,
            actorRole: r.actor_role,
            action: r.action,
            targetType: r.target_type,
            targetId: r.target_id,
            details: r.details,
            timestamp: r.timestamp,
        }));
    }
};
exports.AuditService = AuditService;
exports.AuditService = AuditService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AuditService);
//# sourceMappingURL=audit.service.js.map