import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(params: {
    actorEmail: string;
    actorRole: string;
    action: string;
    targetType: string;
    targetId: string;
    details: string;
  }) {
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
}
