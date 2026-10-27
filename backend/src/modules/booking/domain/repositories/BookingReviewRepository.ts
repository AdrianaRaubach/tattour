import type { BookingReview, NewBookingReview } from "../entities/BookingReview.js";

export interface BookingReviewRepository {
    create(review: NewBookingReview): Promise<BookingReview>;
    findByBookingIds(bookingIds: string[]): Promise<BookingReview[]>;
}
