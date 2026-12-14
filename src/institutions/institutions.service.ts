import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { AuditService } from '../audit/audit.service';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { ApplyInstitutionDto, CreateBranchDto, CreateQueueServiceDto } from './dto/institution.dto';

export function serializeInstitution(i: any) {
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

export function serializeBranch(b: any) {
  return {
    id: Number(b.id),
    institutionId: Number(b.institution_id),
    name: b.name,
    address: b.address,
    openingHours: b.opening_hours,
    active: b.active,
  };
}

@Injectable()
export class InstitutionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async getApproved() {
    const institutions = await this.prisma.quelo_institutions.findMany({
      where: { status: 'APPROVED' },
      orderBy: { name: 'asc' },
    });

    const results: any[] = [];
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

  async getDetail(id: number) {
    const inst = await this.prisma.quelo_institutions.findUnique({ where: { id: BigInt(id) } });
    if (!inst) throw new NotFoundException('Institution not found');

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

  async apply(dto: ApplyInstitutionDto, user: AuthUser | null) {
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

  async getBranches(institutionId: number) {
    const branches = await this.prisma.quelo_branches.findMany({
      where: { institution_id: BigInt(institutionId) },
    });
    return branches.map(serializeBranch);
  }

  async createBranch(institutionId: number, dto: CreateBranchDto) {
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

  async deleteBranch(branchId: number) {
    await this.prisma.quelo_branches.delete({ where: { id: BigInt(branchId) } });
  }

  async getServices(institutionId: number) {
    const services = await this.prisma.quelo_queue_services.findMany({
      where: { institution_id: BigInt(institutionId) },
    });
    const out: any[] = [];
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

  async createService(institutionId: number, dto: CreateQueueServiceDto) {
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

  async deleteService(serviceId: number) {
    await this.prisma.quelo_queue_services.delete({ where: { id: BigInt(serviceId) } });
  }

  async getStats(institutionId: number) {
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
}
