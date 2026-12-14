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
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
let NotificationsService = class NotificationsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getUserNotifications(userId) {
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
    async markAsRead(notificationId) {
        const updated = await this.prisma.notifications.update({
            where: { id: BigInt(notificationId) },
            data: { is_read: true },
        });
        return { id: Number(updated.id), isRead: updated.is_read };
    }
    async create(userId, message, type = 'INFO') {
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
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map