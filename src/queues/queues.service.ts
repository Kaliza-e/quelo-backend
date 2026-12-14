import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { JoinQueueDto, UpdateTicketStatusDto } from './dto/queue.dto';
import { QueuesGateway } from './queues.gateway';

export function serializeTicket(t: any) {
  return {
    id: Number(t.id),
    ticketNumber: t.ticket_number,
    userId: t.user_id ? Number(t.user_id) : null,
    userName: t.user_name,
    institutionId: Number(t.institution_id),
    institutionName: t.institution_name,
    branchId: t.branch_id ? Number(t.branch_id) : null,
    branchName: t.branch_name,
    serviceId: Number(t.service_id),
    serviceName: t.service_name,
    joinMode: t.join_mode,
    status: t.status,
    queuePosition: t.queue_position,
    estimatedWaitMinutes: t.estimated_wait_minutes,
    counterName: t.counter_name,
    createdAt: t.created_at,
    calledAt: t.called_at,
    completedAt: t.completed_at,
  };
}

@Injectable()
export class QueuesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: QueuesGateway,
  ) {}

  async joinQueue(dto: JoinQueueDto, user: AuthUser | null) {
    const serviceId = BigInt(dto.serviceId);
    const service = await this.prisma.quelo_queue_services.findUnique({ where: { id: serviceId } });
    if (!service) {
      throw new BadRequestException('Queue service not found');
    }

    const [institution, branch, existingCount, aheadCount] = await Promise.all([
      this.prisma.quelo_institutions.findUnique({ where: { id: service.institution_id } }),
      service.branch_id
        ? this.prisma.quelo_branches.findUnique({ where: { id: service.branch_id } })
        : Promise.resolve(null),
      this.prisma.quelo_queue_tickets.count({ where: { service_id: serviceId } }),
      this.prisma.quelo_queue_tickets.count({
        where: { service_id: serviceId, status: { in: ['WAITING', 'CALLED', 'SERVING'] } },
      }),
    ]);

    const ticketNumber = `${service.code_prefix}-${String(existingCount + 1).padStart(3, '0')}`;
    const fullName = user
      ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || user.email
      : dto.guestName || 'Walk-in Visitor';

    const created = await this.prisma.quelo_queue_tickets.create({
      data: {
        ticket_number: ticketNumber,
        user_id: user ? BigInt(user.id) : null,
        user_name: fullName,
        institution_id: service.institution_id,
        institution_name: institution?.name || 'Community Center',
        branch_id: branch?.id || null,
        branch_name: branch?.name || 'Main Branch',
        service_id: service.id,
        service_name: service.name,
        join_mode: (dto.joinMode || 'REMOTE').toUpperCase(),
        status: 'WAITING',
        queue_position: aheadCount + 1,
        estimated_wait_minutes: (aheadCount + 1) * service.avg_service_minutes,
        created_at: new Date(),
      },
    });

    await this.broadcastUpdate(Number(service.id));
    return serializeTicket(created);
  }

  async getMyTickets(user: AuthUser | null) {
    if (!user) return [];
    const rows = await this.prisma.quelo_queue_tickets.findMany({
      where: { user_id: BigInt(user.id) },
      orderBy: { created_at: 'desc' },
    });
    return rows.map(serializeTicket);
  }

  async getInstitutionQueue(institutionId: number) {
    const rows = await this.prisma.quelo_queue_tickets.findMany({
      where: { institution_id: BigInt(institutionId) },
      orderBy: { created_at: 'desc' },
    });
    return rows.map(serializeTicket);
  }

  async getLiveServiceQueue(serviceId: number) {
    const active = await this.prisma.quelo_queue_tickets.findMany({
      where: {
        service_id: BigInt(serviceId),
        status: { in: ['SERVING', 'CALLED', 'WAITING'] },
      },
      orderBy: { created_at: 'asc' },
    });

    const nowServing = active.find((t) => t.status === 'SERVING' || t.status === 'CALLED') || null;
    const waiting = active.filter((t) => t.status === 'WAITING');

    return {
      serviceId,
      nowServing: nowServing ? serializeTicket(nowServing) : null,
      waitingCount: waiting.length,
      waitingTickets: waiting.map(serializeTicket),
    };
  }

  async callNext(serviceId: number, counterName = 'Counter 1') {
    const waiting = await this.prisma.quelo_queue_tickets.findMany({
      where: { service_id: BigInt(serviceId), status: 'WAITING' },
      orderBy: { created_at: 'asc' },
      take: 1,
    });
    if (waiting.length === 0) {
      return { message: 'No waiting tickets in queue' };
    }

    const updated = await this.prisma.quelo_queue_tickets.update({
      where: { id: waiting[0].id },
      data: {
        status: 'CALLED',
        counter_name: counterName,
        called_at: new Date(),
        queue_position: 0,
        estimated_wait_minutes: 0,
      },
    });

    await this.recalculatePositions(serviceId);
    await this.broadcastUpdate(serviceId);
    return serializeTicket(updated);
  }

  async updateTicketStatus(ticketId: number, dto: UpdateTicketStatusDto) {
    const existing = await this.prisma.quelo_queue_tickets.findUnique({ where: { id: BigInt(ticketId) } });
    if (!existing) throw new NotFoundException('Queue ticket not found');

    const status = dto.status.toUpperCase();
    const data: any = { status };
    if (status === 'CALLED') {
      data.called_at = new Date();
      if (dto.counterName) data.counter_name = dto.counterName;
    } else if (['COMPLETED', 'SKIPPED', 'CANCELLED'].includes(status)) {
      data.completed_at = new Date();
    }

    const updated = await this.prisma.quelo_queue_tickets.update({
      where: { id: existing.id },
      data,
    });

    const serviceId = Number(existing.service_id);
    await this.recalculatePositions(serviceId);
    await this.broadcastUpdate(serviceId);
    return serializeTicket(updated);
  }

  async cancelTicket(ticketId: number) {
    return this.updateTicketStatus(ticketId, { status: 'CANCELLED' });
  }

  private async recalculatePositions(serviceId: number) {
    const svc = await this.prisma.quelo_queue_services.findUnique({ where: { id: BigInt(serviceId) } });
    const avgMins = svc?.avg_service_minutes ?? 5;
    const waiting = await this.prisma.quelo_queue_tickets.findMany({
      where: { service_id: BigInt(serviceId), status: 'WAITING' },
      orderBy: { created_at: 'asc' },
    });

    for (let i = 0; i < waiting.length; i++) {
      await this.prisma.quelo_queue_tickets.update({
        where: { id: waiting[i].id },
        data: { queue_position: i + 1, estimated_wait_minutes: (i + 1) * avgMins },
      });
    }
  }

  private async broadcastUpdate(serviceId: number) {
    try {
      const live = await this.getLiveServiceQueue(serviceId);
      this.gateway.broadcastServiceUpdate(serviceId, live);
    } catch {
      // non-fatal broadcast error
    }
  }
}
