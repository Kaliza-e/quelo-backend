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
exports.InstitutionsService = void 0;
exports.serializeInstitution = serializeInstitution;
exports.serializeBranch = serializeBranch;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
const audit_service_1 = require("../audit/audit.service");
function serializeInstitution(i) {
    return {
        id: Number(i.id),
        name: i.name,
        category: i.category,
        description: i.description,
        address: i.address,
        city: i.city,
        country: i.country,
        contactEmail: i.contact_email,
        contactPhone: i.contact_phone,
        status: i.status,
        ownerUserId: i.owner_user_id ? Number(i.owner_user_id) : null,
        createdAt: i.created_at,
        approvedAt: i.approved_at,
    };
}
function serializeBranch(b) {
    return {
        id: Number(b.id),
        institutionId: Number(b.institution_id),
        name: b.name,
        address: b.address,
        openingHours: b.opening_hours,
        active: b.active,
    };
}
let InstitutionsService = class InstitutionsService {
    prisma;
    audit;
    constructor(prisma, audit) {
        this.prisma = prisma;
        this.audit = audit;
    }
    async getApproved() {
        const institutions = await this.prisma.quelo_institutions.findMany({
            where: { status: 'APPROVED' },
            orderBy: { name: 'asc' },
        });
        const results = [];
        for (const inst of institutions) {
            const [branchCount, serviceCount, activeWaiting] = await Promise.all([
                this.prisma.quelo_branches.count({ where: { institution_id: inst.id } }),
                this.prisma.quelo_queue_services.count({ where: { institution_id: inst.id } }),
                this.prisma.quelo_queue_tickets.count({
                    where: { institution_id: inst.id, status: { in: ['WAITING', 'CALLED'] } },
                }),
            ]);
            results.push({
                ...serializeInstitution(inst),
                branchCount,
                serviceCount,
                activeWaiting,
            });
        }
        return results;
    }
    async getDetail(id) {
        const inst = await this.prisma.quelo_institutions.findUnique({ where: { id: BigInt(id) } });
        if (!inst)
            throw new common_1.NotFoundException('Institution not found');
        const [branches, services] = await Promise.all([
            this.prisma.quelo_branches.findMany({ where: { institution_id: inst.id } }),
            this.getServices(id),
        ]);
        return {
            institution: serializeInstitution(inst),
            branches: branches.map(serializeBranch),
            services,
        };
    }
    async apply(dto, user) {
        const created = await this.prisma.quelo_institutions.create({
            data: {
                name: dto.name.trim(),
                category: dto.category || 'Community',
                description: dto.description || null,
                address: dto.address || null,
                city: dto.city || null,
                country: dto.country || null,
                contact_email: dto.contactEmail || user?.email || null,
                contact_phone: dto.contactPhone || user?.phoneNumber || null,
                status: 'PENDING',
                owner_user_id: user ? BigInt(user.id) : null,
                created_at: new Date(),
            },
        });
        await this.audit.log({
            actorEmail: user?.email || dto.contactEmail || 'applicant',
            actorRole: user?.role || 'USER',
            action: 'INSTITUTION_APPLICATION_SUBMITTED',
            targetType: 'INSTITUTION',
            targetId: String(created.id),
            details: `Submitted registration application for ${created.name}`,
        });
        return serializeInstitution(created);
    }
    async getBranches(institutionId) {
        const branches = await this.prisma.quelo_branches.findMany({
            where: { institution_id: BigInt(institutionId) },
        });
        return branches.map(serializeBranch);
    }
    async createBranch(institutionId, dto) {
        const created = await this.prisma.quelo_branches.create({
            data: {
                institution_id: BigInt(institutionId),
                name: dto.name.trim(),
                address: dto.address || null,
                opening_hours: dto.openingHours || null,
                active: true,
            },
        });
        return serializeBranch(created);
    }
    async deleteBranch(branchId) {
        await this.prisma.quelo_branches.delete({ where: { id: BigInt(branchId) } });
    }
    async getServices(institutionId) {
        const services = await this.prisma.quelo_queue_services.findMany({
            where: { institution_id: BigInt(institutionId) },
        });
        const out = [];
        for (const svc of services) {
            const waitingCount = await this.prisma.quelo_queue_tickets.count({
                where: { service_id: svc.id, status: { in: ['WAITING', 'CALLED'] } },
            });
            out.push({
                id: Number(svc.id),
                institutionId: Number(svc.institution_id),
                branchId: svc.branch_id ? Number(svc.branch_id) : null,
                name: svc.name,
                codePrefix: svc.code_prefix,
                description: svc.description,
                avgServiceMinutes: svc.avg_service_minutes,
                active: svc.active,
                waitingCount,
                estimatedWaitMinutes: waitingCount * svc.avg_service_minutes,
            });
        }
        return out;
    }
    async createService(institutionId, dto) {
        const created = await this.prisma.quelo_queue_services.create({
            data: {
                institution_id: BigInt(institutionId),
                branch_id: dto.branchId ? BigInt(dto.branchId) : null,
                name: dto.name.trim(),
                code_prefix: (dto.codePrefix || 'Q').toUpperCase(),
                description: dto.description || null,
                avg_service_minutes: dto.avgServiceMinutes ?? 6,
                active: true,
            },
        });
        return {
            id: Number(created.id),
            institutionId: Number(created.institution_id),
            branchId: created.branch_id ? Number(created.branch_id) : null,
            name: created.name,
            codePrefix: created.code_prefix,
            description: created.description,
            avgServiceMinutes: created.avg_service_minutes,
            active: created.active,
            waitingCount: 0,
            estimatedWaitMinutes: 0,
        };
    }
    async deleteService(serviceId) {
        await this.prisma.quelo_queue_services.delete({ where: { id: BigInt(serviceId) } });
    }
    async getStats(institutionId) {
        const instId = BigInt(institutionId);
        const [tickets, branchesCount, servicesCount] = await Promise.all([
            this.prisma.quelo_queue_tickets.findMany({ where: { institution_id: instId } }),
            this.prisma.quelo_branches.count({ where: { institution_id: instId } }),
            this.prisma.quelo_queue_services.count({ where: { institution_id: instId } }),
        ]);
        const waiting = tickets.filter((t) => t.status === 'WAITING').length;
        const serving = tickets.filter((t) => t.status === 'SERVING' || t.status === 'CALLED').length;
        const completed = tickets.filter((t) => t.status === 'COMPLETED').length;
        const skipped = tickets.filter((t) => t.status === 'SKIPPED').length;
        return {
            totalTickets: tickets.length,
            waiting,
            serving,
            completed,
            skipped,
            completionRate: tickets.length === 0 ? 94 : Math.round((completed * 100) / Math.max(1, completed + skipped)),
            branchesCount,
            servicesCount,
        };
    }
};
exports.InstitutionsService = InstitutionsService;
exports.InstitutionsService = InstitutionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_service_1.AuditService])
], InstitutionsService);
//# sourceMappingURL=institutions.service.js.map