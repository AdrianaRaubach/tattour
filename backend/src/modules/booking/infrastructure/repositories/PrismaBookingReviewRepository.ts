import { prisma } from "../../../../shared/database/prisma.js";
import type { Prisma } from "@prisma/client";
import type { BookingReview, NewBookingReview, ReceivedReview, ReviewSummary, ReviewTarget } from "../../domain/entities/BookingReview.js";
import type { BookingReviewRepository } from "../../domain/repositories/BookingReviewRepository.js";

function receivedWhere(target: ReviewTarget): Prisma.BookingReviewWhereInput {
    return target.kind === "tattoo-artist"
        ? { authorRole: "TATTOO_STUDIO", booking: { tattooArtistId: target.id } }
        : { authorRole: "TATTOO_ARTIST", booking: { tattooStudioId: target.id } };
}

const roundAverage = (average: number | null) => (average != null ? Math.round(average * 10) / 10 : null);

export class PrismaBookingReviewRepository implements BookingReviewRepository {
    async create(review: NewBookingReview): Promise<BookingReview> {
        return prisma.bookingReview.create({ data: review });
    }

    async findByBookingIds(bookingIds: string[]): Promise<BookingReview[]> {
        if (bookingIds.length === 0) return [];
        return prisma.bookingReview.findMany({ where: { bookingId: { in: bookingIds } } });
    }

    async summarizeReceived(target: ReviewTarget): Promise<ReviewSummary> {
        const result = await prisma.bookingReview.aggregate({
            where: receivedWhere(target),
            _avg: { rating: true },
            _count: { _all: true },
        });
        return { average: roundAverage(result._avg.rating), total: result._count._all };
    }

    async summarizeReceivedByTattooStudios(tattooStudioIds: string[]): Promise<Map<string, ReviewSummary>> {
        const summaries = new Map<string, ReviewSummary>();
        if (tattooStudioIds.length === 0) return summaries;

        const rows = await prisma.bookingReview.findMany({
            where: { authorRole: "TATTOO_ARTIST", booking: { tattooStudioId: { in: tattooStudioIds } } },
            select: { rating: true, booking: { select: { tattooStudioId: true } } },
        });

        const sums = new Map<string, { sum: number; total: number }>();
        for (const row of rows) {
            const current = sums.get(row.booking.tattooStudioId) ?? { sum: 0, total: 0 };
            sums.set(row.booking.tattooStudioId, { sum: current.sum + row.rating, total: current.total + 1 });
        }
        for (const [tattooStudioId, { sum, total }] of sums) {
            summaries.set(tattooStudioId, { average: roundAverage(sum / total), total });
        }
        return summaries;
    }

    async findReceived(target: ReviewTarget, skip: number, take: number): Promise<ReceivedReview[]> {
        const rows = await prisma.bookingReview.findMany({
            where: receivedWhere(target),
            include: {
                booking: {
                    select: {
                        tattooStudio: { select: { tattooStudioName: true } },
                        tattooArtist: { select: { name: true } },
                    },
                },
            },
            orderBy: { createdAt: "desc" },
            skip,
            take,
        });
        return rows.map((row) => ({
            id: row.id,
            authorName: target.kind === "tattoo-artist" ? row.booking.tattooStudio.tattooStudioName : row.booking.tattooArtist.name,
            rating: row.rating,
            comment: row.comment,
            createdAt: row.createdAt,
        }));
    }
}
