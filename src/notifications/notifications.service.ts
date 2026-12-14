import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async getUserNotifications(userId: number) {
    const rows = await this.prisma.notifications.findMany({
      where: { user_id: BigInt(userId) },
      orderBy: { created_at: 'desc' },
    });
    return rows.map((n) => ({
      id: Number(n.id),
      message: n.message,
      type: n.type,
      isRead: n.is_read,
      createdAt: n.created_at,
      userId: n.user_id ? Number(n.user_id) : null,
    }));
  }

  async markAsRead(notificationId: number) {
    const updated = await this.prisma.notifications.update({
      where: { id: BigInt(notificationId) },
      data: { is_read: true },
    });
    return { id: Number(updated.id), isRead: updated.is_read };
  }

  async create(userId: number, message: string, type = 'INFO') {
    const created = await this.prisma.notifications.create({
      data: {
        user_id: BigInt(userId),
        message,
        type,
        is_read: false,
        created_at: new Date(),
      },
    });
    return {
      id: Number(created.id),
      message: created.message,
      type: created.type,
      isRead: created.is_read,
      createdAt: created.created_at,
    };
  }
}
