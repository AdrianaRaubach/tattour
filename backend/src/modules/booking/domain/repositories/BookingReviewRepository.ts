import type { BookingReview, NewBookingReview, ReceivedReview, ReviewSummary, ReviewTarget } from "../entities/BookingReview.js";

export interface BookingReviewRepository {
    create(review: NewBookingReview): Promise<BookingReview>;
    findByBookingIds(bookingIds: string[]): Promise<BookingReview[]>;
    summarizeReceived(target: ReviewTarget): Promise<ReviewSummary>;
    summarizeReceivedByTattooStudios(tattooStudioIds: string[]): Promise<Map<string, ReviewSummary>>;
    findReceived(target: ReviewTarget, skip: number, take: number): Promise<ReceivedReview[]>;
}
