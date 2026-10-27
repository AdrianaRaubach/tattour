import type { NotificationType } from "../entities/Notification.js";

export type RealtimeMessage = {
    event: "notification.created";
    notificationId: string;
    type: NotificationType;
    bookingId: string;
};

export interface RealtimeNotifier {
    notifyUser(userId: string, message: RealtimeMessage): void;
}
