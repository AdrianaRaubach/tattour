import type { NewNotification, NotificationRecord, NotificationType } from "../entities/Notification.js";

export interface NotificationRepository {
    createMany(notifications: NewNotification[]): Promise<NotificationRecord[]>;
    upsertUnread(notification: NewNotification): Promise<NotificationRecord>;
    findByUserId(userId: string): Promise<NotificationRecord[]>;
    findById(id: string): Promise<NotificationRecord | null>;
    markAsRead(id: string): Promise<void>;
    markAllAsRead(userId: string): Promise<void>;
    markBookingAsRead(userId: string, bookingId: string, type: NotificationType): Promise<void>;
}
