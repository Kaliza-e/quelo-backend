import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { AuditService } from '../audit/audit.service';
import { serializeInstitution } from '../institutions/institutions.service';
import { serializeUser } from '../auth/auth.service';
import { AuthUser } from '../common/decorators/current-user.decorator';

const ALLOWED_ROLES = ['USER', 'OPERATOR', 'INSTITUTION_ADMIN', 'PLATFORM_ADMIN', 'PASSENGER', 'DRIVER', 'ADMIN'];

@Injectable()
export class PlatformService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async getOverview() {
    const [
      totalInstitutions,
      approvedInstitutions,
      pendingApplications,
      totalUsers,
      totalQueueTickets,
      activeQueueTickets,
      totalLostFoundItems,
      recoveredItems,
      pendingClaims,
    ] = await Promise.all([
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
    return rows.map(serializeInstitution);
  }

  async updateInstitutionStatus(id: number, status: string, actor: AuthUser | null) {
    const normalized = status.toUpperCase();
    const existing = await this.prisma.quelo_institutions.findUnique({ where: { id: BigInt(id) } });
    if (!existing) throw new NotFoundException('Institution not found');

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

    return serializeInstitution(updated);
  }

  async getAllUsers() {
    const rows = await this.prisma.users.findMany({ orderBy: { id: 'asc' } });
    return rows.map(serializeUser);
  }

  async updateUserRole(id: number, role: string, actor: AuthUser | null) {
    const normalized = role.toUpperCase();
    if (!ALLOWED_ROLES.includes(normalized)) {
      throw new BadRequestException(`Unsupported role: ${role}`);
    }
    const existing = await this.prisma.users.findUnique({ where: { id: BigInt(id) } });
    if (!existing) throw new NotFoundException('User not found');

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

    return serializeUser(updated);
  }

  getAuditLogs() {
    return this.audit.getRecent(100);
  }
}
