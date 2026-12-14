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
exports.PlatformService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
const audit_service_1 = require("../audit/audit.service");
const institutions_service_1 = require("../institutions/institutions.service");
const auth_service_1 = require("../auth/auth.service");
const ALLOWED_ROLES = ['USER', 'OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN', 'PASSENGER', 'DRIVER', 'ADMIN'];
let PlatformService = class PlatformService {
    prisma;
    audit;
    constructor(prisma, audit) {
        this.prisma = prisma;
        this.audit = audit;
    }
    async getOverview() {
        const [totalInstitutions, approvedInstitutions, pendingApplications, totalUsers, totalQueueTickets, activeQueueTickets, totalLostFoundItems, recoveredItems, pendingClaims,] = await Promise.all([
            this.prisma.quelo_institutions.count(),
            this.prisma.quelo_institutions.count({ where: { status: 'APPROVED' } }),
            this.prisma.quelo_institutions.count({ where: { status: 'PENDING' } }),
            this.prisma.users.count(),
            this.prisma.quelo_queue_tickets.count(),
            this.prisma.quelo_queue_tickets.count({ where: { status: { in: ['WAITING', 'SERVING', 'CALLED'] } } }),
            this.prisma.quelo_lost_found_items.count(),
            this.prisma.quelo_lost_found_items.count({ where: { status: 'RECOVERED' } }),
            this.prisma.quelo_ownership_claims.count({ where: { status: 'PENDING' } }),
        ]);
        return {
            totalInstitutions,
            approvedInstitutions,
            pendingApplications,
            totalUsers,
            totalQueueTickets,
            activeQueueTickets,
            totalLostFoundItems,
            recoveredItems,
            pendingClaims,
        };
    }
    async getAllInstitutions() {
        const rows = await this.prisma.quelo_institutions.findMany({
            orderBy: { created_at: 'desc' },
        });
        return rows.map(institutions_service_1.serializeInstitution);
    }
    async updateInstitutionStatus(id, status, actor) {
        const normalized = status.toUpperCase();
        const existing = await this.prisma.quelo_institutions.findUnique({ where: { id: BigInt(id) } });
        if (!existing)
            throw new common_1.NotFoundException('Institution not found');
        const updated = await this.prisma.quelo_institutions.update({
            where: { id: existing.id },
            data: {
                status: normalized,
                ...(normalized === 'APPROVED' ? { approved_at: new Date() } : {}),
            },
        });
        await this.audit.log({
            actorEmail: actor?.email || 'platform-admin',
            actorRole: actor?.role || 'PLATFORM_ADMIN',
            action: `INSTITUTION_STATUS_${normalized}`,
            targetType: 'INSTITUTION',
            targetId: String(updated.id),
            details: `Updated institution '${updated.name}' status to ${normalized}`,
        });
        return (0, institutions_service_1.serializeInstitution)(updated);
    }
    async getAllUsers() {
        const rows = await this.prisma.users.findMany({ orderBy: { id: 'asc' } });
        return rows.map(auth_service_1.serializeUser);
    }
    async updateUserRole(id, role, actor) {
        const normalized = role.toUpperCase();
        if (!ALLOWED_ROLES.includes(normalized)) {
            throw new common_1.BadRequestException(`Unsupported role: ${role}`);
        }
        const existing = await this.prisma.users.findUnique({ where: { id: BigInt(id) } });
        if (!existing)
            throw new common_1.NotFoundException('User not found');
        const updated = await this.prisma.users.update({
            where: { id: existing.id },
            data: { role: normalized },
        });
        await this.audit.log({
            actorEmail: actor?.email || 'platform-admin',
            actorRole: actor?.role || 'PLATFORM_ADMIN',
            action: 'USER_ROLE_UPDATED',
            targetType: 'USER',
            targetId: String(updated.id),
            details: `Updated role for ${updated.email} to ${normalized}`,
        });
        return (0, auth_service_1.serializeUser)(updated);
    }
    getAuditLogs() {
        return this.audit.getRecent(100);
    }
};
exports.PlatformService = PlatformService;
exports.PlatformService = PlatformService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_service_1.AuditService])
], PlatformService);
//# sourceMappingURL=platform.service.js.map