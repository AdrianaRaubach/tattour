import { prisma } from "../../../../shared/database/prisma.js";
import type { NewNotification, NotificationRecord, NotificationType } from "../../domain/entities/Notification.js";
import type { NotificationRepository } from "../../domain/repositories/NotificationRepository.js";

export class PrismaNotificationRepository implements NotificationRepository {
    async createMany(notifications: NewNotification[]): Promise<NotificationRecord[]> {
        if (notifications.length === 0) return [];
        return prisma.notification.createManyAndReturn({ data: notifications, skipDuplicates: true });
    }

    async upsertUnread(notification: NewNotification): Promise<NotificationRecord> {
        return prisma.notification.upsert({
            where: { userId_role_bookingId_type: notification },
            create: notification,
            update: { readAt: null, createdAt: new Date() },
        });
    }

    async findByUserId(userId: string): Promise<NotificationRecord[]> {
        return prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
    }

    async findById(id: string): Promise<NotificationRecord | null> {
        return prisma.notification.findUnique({ where: { id } });
    }

    async markAsRead(id: string): Promise<void> {
        await prisma.notification.updateMany({ where: { id, readAt: null }, data: { readAt: new Date() } });
    }

    async markAllAsRead(userId: string): Promise<void> {
        await prisma.notification.updateMany({ where: { userId, readAt: null }, data: { readAt: new Date() } });
    }

    async markBookingAsRead(userId: string, bookingId: string, type: NotificationType): Promise<void> {
        await prisma.notification.updateMany({ where: { userId, bookingId, type, readAt: null }, data: { readAt: new Date() } });
    }
}
