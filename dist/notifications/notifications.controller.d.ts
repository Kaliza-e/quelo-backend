import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private readonly service;
    constructor(service: NotificationsService);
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
}
