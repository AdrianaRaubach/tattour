import type { ProfileRole } from "../../../booking/domain/entities/BookingReview.js";

export type NotificationType =
    | "BOOKING_REQUESTED"
    | "BOOKING_APPROVED"
    | "BOOKING_REJECTED"
    | "BOOKING_CANCELLED"
    | "BOOKING_NO_SHOW"
    | "REVIEW_REQUESTED";

export type NotificationRecord = {
    id: string;
    userId: string;
    role: ProfileRole;
    type: NotificationType;
    bookingId: string;
    readAt: Date | null;
    createdAt: Date;
};

export type NewNotification = {
    userId: string;
    role: ProfileRole;
    type: NotificationType;
    bookingId: string;
};
