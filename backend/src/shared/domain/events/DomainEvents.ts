import type { Booking } from "../../../modules/booking/domain/entities/Booking.js";
import type { ChatMessage } from "../../../modules/chat/domain/entities/ChatMessage.js";
import type { NotificationRecord } from "../../../modules/notification/domain/entities/Notification.js";

export type DomainEvents = {
    "booking.requested": { booking: Booking };
    "booking.status-changed": { booking: Booking; action: "approve" | "reject" | "cancel" | "no-show" };
    "chat.message-sent": { message: ChatMessage; booking: Booking };
    "notification.created": { notifications: NotificationRecord[] };
};
