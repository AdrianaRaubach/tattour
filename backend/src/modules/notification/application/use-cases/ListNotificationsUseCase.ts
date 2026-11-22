import type { ChatMessage } from "../../../chat/domain/entities/ChatMessage.js";
import type { ChatMessageRepository } from "../../../chat/domain/repositories/ChatMessageRepository.js";
import type { Booking } from "../../../booking/domain/entities/Booking.js";
import type { ProfileRole } from "../../../booking/domain/entities/BookingReview.js";
import type { BookingRepository } from "../../../booking/domain/repositories/BookingRepository.js";
import type { BookingReviewRepository } from "../../../booking/domain/repositories/BookingReviewRepository.js";
import type { NotificationType } from "../../domain/entities/Notification.js";
import type { NotificationRepository } from "../../domain/repositories/NotificationRepository.js";

export type NotificationItem = {
    id: string;
    type: NotificationType;
    role: ProfileRole;
    read: boolean;
    createdAt: Date;
    counterpartName: string;
    reviewed: boolean | null;
    lastMessage: ChatMessage | null;
    booking: Booking;
};

export class ListNotificationsUseCase {
    constructor(
        private readonly notificationRepository: NotificationRepository,
        private readonly bookingRepository: BookingRepository,
        private readonly bookingReviewRepository: BookingReviewRepository,
        private readonly chatMessageRepository: ChatMessageRepository,
    ) {}

    async execute(userId: string): Promise<NotificationItem[]> {
        const records = await this.notificationRepository.findByUserId(userId);
        const bookingIds = [...new Set(records.map((record) => record.bookingId))];
        const chatBookingIds = [...new Set(records.filter((record) => record.type === "NEW_MESSAGE").map((record) => record.bookingId))];
        const [bookings, reviews, lastMessages] = await Promise.all([
            this.bookingRepository.findByIds(bookingIds),
            this.bookingReviewRepository.findByBookingIds(bookingIds),
            this.chatMessageRepository.findLastByBookingIds(chatBookingIds),
        ]);
        const bookingsById = new Map(bookings.map((booking) => [booking.id, booking]));

        return records.flatMap((record) => {
            const booking = bookingsById.get(record.bookingId);
            if (!booking) return [];

            return [{
                id: record.id,
                type: record.type,
                role: record.role,
                read: record.readAt != null,
                createdAt: record.createdAt,
                counterpartName: record.role === "TATTOO_STUDIO" ? booking.tattooArtist.name : booking.tattooStudio.tattooStudioName,
                reviewed: record.type === "REVIEW_REQUESTED"
                    ? reviews.some((review) => review.bookingId === record.bookingId && review.authorRole === record.role)
                    : null,
                lastMessage: record.type === "NEW_MESSAGE" ? lastMessages.get(record.bookingId) ?? null : null,
                booking,
            }];
        });
    }
}
