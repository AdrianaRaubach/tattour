import type { ChatMessage } from "../../../chat/domain/entities/ChatMessage.js";
import type { NotificationType } from "../entities/Notification.js";

export type RealtimeMessage =
    | {
        event: "notification.created";
        notificationId: string;
        type: NotificationType;
        bookingId: string;
    }
    | {
        event: "chat.message";
        message: ChatMessage;
    };

export interface RealtimeNotifier {
    notifyUser(userId: string, message: RealtimeMessage): void;
}
