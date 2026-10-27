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
    booking: Booking;
};

export class ListNotificationsUseCase {
    constructor(
        private readonly notificationRepository: NotificationRepository,
        private readonly bookingRepository: BookingRepository,
        private readonly bookingReviewRepository: BookingReviewRepository,
    ) {}

    async execute(userId: string): Promise<NotificationItem[]> {
        const records = await this.notificationRepository.findByUserId(userId);
        const bookingIds = [...new Set(records.map((record) => record.bookingId))];
        const [bookings, reviews] = await Promise.all([
            this.bookingRepository.findByIds(bookingIds),
            this.bookingReviewRepository.findByBookingIds(bookingIds),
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
                booking,
            }];
        });
    }
}
