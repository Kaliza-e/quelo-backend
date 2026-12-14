import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { AuditService } from '../audit/audit.service';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { ReportItemDto, ReviewClaimDto, SubmitClaimDto } from './dto/lost-found.dto';

function serializeItem(i: any) {
  const gallery: string[] = Array.isArray(i.images)
    ? i.images.map((img: any) => img.url).filter(Boolean)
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

function serializeClaim(c: any) {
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

@Injectable()
export class LostFoundService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async getItems(params: { type?: string; category?: string; institutionId?: number; q?: string }) {
    const where: any = {};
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
          const term = params.q!.toLowerCase();
          return (
            item.title?.toLowerCase().includes(term) ||
            item.description?.toLowerCase().includes(term) ||
            item.location?.toLowerCase().includes(term)
          );
        })
      : items;

    return filtered.map(serializeItem);
  }

  async getItemById(id: number) {
    const item = await this.prisma.quelo_lost_found_items.findUnique({
      where: { id: BigInt(id) },
      include: { images: { orderBy: { sort_order: 'asc' } } },
    });
    if (!item) throw new NotFoundException('Item not found');
    return serializeItem(item);
  }

  async reportItem(dto: ReportItemDto, user: AuthUser | null) {
    let institutionName: string | null = null;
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
      .filter((u): u is string => Boolean(u));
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

  async getMyItems(user: AuthUser | null) {
    if (!user) return [];
    const rows = await this.prisma.quelo_lost_found_items.findMany({
      where: { reporter_user_id: BigInt(user.id) },
      include: { images: { orderBy: { sort_order: 'asc' } } },
      orderBy: { created_at: 'desc' },
    });
    return rows.map(serializeItem);
  }

  async submitClaim(itemId: number, dto: SubmitClaimDto, user: AuthUser | null) {
    const item = await this.prisma.quelo_lost_found_items.findUnique({ where: { id: BigInt(itemId) } });
    if (!item) throw new NotFoundException('Lost & Found item not found');

    const claimantName =
      dto.claimantName ||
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

  async getMyClaims(user: AuthUser | null) {
    if (!user) return [];
    const rows = await this.prisma.quelo_ownership_claims.findMany({
      where: { claimant_user_id: BigInt(user.id) },
      orderBy: { created_at: 'desc' },
    });
    return rows.map(serializeClaim);
  }

  async getInstitutionClaims(institutionId: number) {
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

  async reviewClaim(claimId: number, dto: ReviewClaimDto, user: AuthUser | null) {
    const claim = await this.prisma.quelo_ownership_claims.findUnique({ where: { id: BigInt(claimId) } });
    if (!claim) throw new NotFoundException('Ownership claim not found');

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
}
