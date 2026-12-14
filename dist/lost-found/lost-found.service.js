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
exports.LostFoundService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
const audit_service_1 = require("../audit/audit.service");
function serializeItem(i) {
    const gallery = Array.isArray(i.images)
        ? i.images.map((img) => img.url).filter(Boolean)
        : [];
    const primaryImage = i.image_url || gallery[0] || null;
    if (primaryImage && !gallery.includes(primaryImage)) {
        gallery.unshift(primaryImage);
    }
    return {
        id: Number(i.id),
        type: i.type,
        title: i.title,
        category: i.category,
        description: i.description,
        location: i.location,
        dateOccurred: i.date_occurred,
        imageUrl: primaryImage,
        imageUrls: gallery,
        institutionId: i.institution_id ? Number(i.institution_id) : null,
        institutionName: i.institution_name,
        reporterUserId: i.reporter_user_id ? Number(i.reporter_user_id) : null,
        reporterName: i.reporter_name,
        status: i.status,
        createdAt: i.created_at,
    };
}
function serializeClaim(c) {
    return {
        id: Number(c.id),
        itemId: Number(c.item_id),
        itemTitle: c.item_title,
        institutionId: c.institution_id ? Number(c.institution_id) : null,
        claimantUserId: c.claimant_user_id ? Number(c.claimant_user_id) : null,
        claimantName: c.claimant_name,
        claimantEmail: c.claimant_email,
        claimantPhone: c.claimant_phone,
        proofDetails: c.proof_details,
        identifyingMarks: c.identifying_marks,
        status: c.status,
        reviewNotes: c.review_notes,
        createdAt: c.created_at,
        reviewedAt: c.reviewed_at,
    };
}
let LostFoundService = class LostFoundService {
    prisma;
    audit;
    constructor(prisma, audit) {
        this.prisma = prisma;
        this.audit = audit;
    }
    async getItems(params) {
        const where = {};
        if (params.type && params.type.toUpperCase() !== 'ALL') {
            where.type = params.type.toUpperCase();
        }
        if (params.category && params.category.toUpperCase() !== 'ALL') {
            where.category = { equals: params.category, mode: 'insensitive' };
        }
        if (params.institutionId) {
            where.institution_id = BigInt(params.institutionId);
        }
        const items = await this.prisma.quelo_lost_found_items.findMany({
            where,
            include: { images: { orderBy: { sort_order: 'asc' } } },
            orderBy: { created_at: 'desc' },
        });
        const filtered = params.q
            ? items.filter((item) => {
                const term = params.q.toLowerCase();
                return (item.title?.toLowerCase().includes(term) ||
                    item.description?.toLowerCase().includes(term) ||
                    item.location?.toLowerCase().includes(term));
            })
            : items;
        return filtered.map(serializeItem);
    }
    async getItemById(id) {
        const item = await this.prisma.quelo_lost_found_items.findUnique({
            where: { id: BigInt(id) },
            include: { images: { orderBy: { sort_order: 'asc' } } },
        });
        if (!item)
            throw new common_1.NotFoundException('Item not found');
        return serializeItem(item);
    }
    async reportItem(dto, user) {
        let institutionName = null;
        if (dto.institutionId) {
            const inst = await this.prisma.quelo_institutions.findUnique({
                where: { id: BigInt(dto.institutionId) },
            });
            institutionName = inst?.name || null;
        }
        const reporterName = user
            ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || user.email
            : 'Community Member';
        const combinedUrls = [
            ...(dto.imageUrls || []),
            ...(dto.imageUrl ? [dto.imageUrl] : []),
        ]
            .map((u) => u?.trim())
            .filter((u) => Boolean(u));
        const uniqueUrls = Array.from(new Set(combinedUrls)).slice(0, 5);
        const created = await this.prisma.quelo_lost_found_items.create({
            data: {
                type: (dto.type || 'LOST').toUpperCase(),
                title: dto.title.trim(),
                category: dto.category || 'Other',
                description: dto.description || null,
                location: dto.location || null,
                date_occurred: dto.dateOccurred || new Date().toISOString().slice(0, 10),
                image_url: uniqueUrls[0] || null,
                institution_id: dto.institutionId ? BigInt(dto.institutionId) : null,
                institution_name: institutionName,
                reporter_user_id: user ? BigInt(user.id) : null,
                reporter_name: reporterName,
                status: 'OPEN',
                created_at: new Date(),
                ...(uniqueUrls.length > 0
                    ? {
                        images: {
                            create: uniqueUrls.map((url, idx) => ({
                                url,
                                sort_order: idx,
                            })),
                        },
                    }
                    : {}),
            },
            include: { images: { orderBy: { sort_order: 'asc' } } },
        });
        return serializeItem(created);
    }
    async getMyItems(user) {
        if (!user)
            return [];
        const rows = await this.prisma.quelo_lost_found_items.findMany({
            where: { reporter_user_id: BigInt(user.id) },
            include: { images: { orderBy: { sort_order: 'asc' } } },
            orderBy: { created_at: 'desc' },
        });
        return rows.map(serializeItem);
    }
    async submitClaim(itemId, dto, user) {
        const item = await this.prisma.quelo_lost_found_items.findUnique({ where: { id: BigInt(itemId) } });
        if (!item)
            throw new common_1.NotFoundException('Lost & Found item not found');
        const claimantName = dto.claimantName ||
            (user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username : 'Claimant');
        const created = await this.prisma.quelo_ownership_claims.create({
            data: {
                item_id: item.id,
                item_title: item.title,
                institution_id: item.institution_id,
                claimant_user_id: user ? BigInt(user.id) : null,
                claimant_name: claimantName,
                claimant_email: dto.claimantEmail || user?.email || null,
                claimant_phone: dto.claimantPhone || user?.phoneNumber || null,
                proof_details: dto.proofDetails,
                identifying_marks: dto.identifyingMarks || null,
                status: 'PENDING',
                created_at: new Date(),
            },
        });
        return serializeClaim(created);
    }
    async getMyClaims(user) {
        if (!user)
            return [];
        const rows = await this.prisma.quelo_ownership_claims.findMany({
            where: { claimant_user_id: BigInt(user.id) },
            orderBy: { created_at: 'desc' },
        });
        return rows.map(serializeClaim);
    }
    async getInstitutionClaims(institutionId) {
        const rows = await this.prisma.quelo_ownership_claims.findMany({
            where: { institution_id: BigInt(institutionId) },
            orderBy: { created_at: 'desc' },
        });
        return rows.map(serializeClaim);
    }
    async getAllClaims() {
        const rows = await this.prisma.quelo_ownership_claims.findMany({
            orderBy: { created_at: 'desc' },
        });
        return rows.map(serializeClaim);
    }
    async reviewClaim(claimId, dto, user) {
        const claim = await this.prisma.quelo_ownership_claims.findUnique({ where: { id: BigInt(claimId) } });
        if (!claim)
            throw new common_1.NotFoundException('Ownership claim not found');
        const decision = dto.status.toUpperCase();
        const updated = await this.prisma.quelo_ownership_claims.update({
            where: { id: claim.id },
            data: {
                status: decision,
                review_notes: dto.reviewNotes || '',
                reviewed_at: new Date(),
            },
        });
        if (decision === 'APPROVED') {
            await this.prisma.quelo_lost_found_items.update({
                where: { id: claim.item_id },
                data: { status: 'RECOVERED' },
            });
        }
        await this.audit.log({
            actorEmail: user?.email || 'institution-admin',
            actorRole: user?.role || 'INSTITUTION_ADMIN',
            action: `CLAIM_${decision}`,
            targetType: 'OWNERSHIP_CLAIM',
            targetId: String(claim.id),
            details: `Reviewed claim for item '${claim.item_title}': ${decision}`,
        });
        return serializeClaim(updated);
    }
};
exports.LostFoundService = LostFoundService;
exports.LostFoundService = LostFoundService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        audit_service_1.AuditService])
], LostFoundService);
//# sourceMappingURL=lost-found.service.js.map