import type { Booking } from "../../../modules/booking/domain/entities/Booking.js";
import type { NotificationRecord } from "../../../modules/notification/domain/entities/Notification.js";

export type DomainEvents = {
    "booking.requested": { booking: Booking };
    "booking.status-changed": { booking: Booking; action: "approve" | "reject" | "cancel" | "no-show" };
    "notification.created": { notifications: NotificationRecord[] };
};
