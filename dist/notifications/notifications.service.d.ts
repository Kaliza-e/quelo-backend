import { PrismaService } from '../database/prisma.service';
export declare class NotificationsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getUserNotifications(userId: number): Promise<{
        id: number;
        message: string | null;
        type: string | null;
        isRead: boolean;
        createdAt: Date | null;
        userId: number | null;
    }[]>;
    markAsRead(notificationId: number): Promise<{
        id: number;
        isRead: boolean;
    }>;
    create(userId: number, message: string, type?: string): Promise<{
        id: number;
        message: string | null;
        type: string | null;
        isRead: boolean;
        createdAt: Date | null;
    }>;
}
