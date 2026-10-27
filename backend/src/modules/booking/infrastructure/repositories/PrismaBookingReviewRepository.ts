import { prisma } from "../../../../shared/database/prisma.js";
import type { BookingReview, NewBookingReview } from "../../domain/entities/BookingReview.js";
import type { BookingReviewRepository } from "../../domain/repositories/BookingReviewRepository.js";

export class PrismaBookingReviewRepository implements BookingReviewRepository {
    async create(review: NewBookingReview): Promise<BookingReview> {
        return prisma.bookingReview.create({ data: review });
    }

    async findByBookingIds(bookingIds: string[]): Promise<BookingReview[]> {
        if (bookingIds.length === 0) return [];
        return prisma.bookingReview.findMany({ where: { bookingId: { in: bookingIds } } });
    }
}
