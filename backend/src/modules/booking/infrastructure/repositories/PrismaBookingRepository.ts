import type { Prisma } from "@prisma/client";
import { prisma } from "../../../../shared/database/prisma.js";
import { fromDbDate, toDbDate } from "../../../../shared/domain/dates.js";
import { ACTIVE_BOOKING_STATUSES, type Booking, type BookingCancellation, type BookingStatus, type NewBooking } from "../../domain/entities/Booking.js";
import type { BookingRepository } from "../../domain/repositories/BookingRepository.js";

const include = {
    days: { orderBy: { date: "asc" } },
    tattooArtist: { select: { id: true, name: true } },
    tattooStudio: {
        select: {
            id: true,
            tattooStudioName: true,
            address: { select: { city: true, state: true, neighborhood: true, street: true, number: true } },
        },
    },
} satisfies Prisma.BookingInclude;

type BookingRow = Prisma.BookingGetPayload<{ include: typeof include }>;

const toNumber = (value: Prisma.Decimal | null) => (value != null ? Number(value) : null);

function toDomain(row: BookingRow): Booking {
    return {
        id: row.id,
        tattooArtistId: row.tattooArtistId,
        tattooStudioId: row.tattooStudioId,
        chargeType: row.chargeType,
        status: row.status,
        totalAmount: toNumber(row.totalAmount),
        cancelledBy: row.cancelledBy,
        cancelledAt: row.cancelledAt,
        penaltyPercentage: row.penaltyPercentage,
        penaltyAmount: toNumber(row.penaltyAmount),
        penaltyPaidBy: row.status === "NO_SHOW" ? "TATTOO_ARTIST" : row.penaltyPercentage ? row.cancelledBy : null,
        days: row.days.map((day) => ({
            date: fromDbDate(day.date),
            dailyRate: toNumber(day.dailyRate),
            percentageValue: toNumber(day.percentageValue),
        })),
        tattooArtist: row.tattooArtist,
        tattooStudio: row.tattooStudio,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
    };
}

export class PrismaBookingRepository implements BookingRepository {
    async create(booking: NewBooking): Promise<Booking> {
        const row = await prisma.booking.create({
            data: {
                tattooArtistId: booking.tattooArtistId,
                tattooStudioId: booking.tattooStudioId,
                chargeType: booking.chargeType,
                totalAmount: booking.totalAmount,
                days: {
                    create: booking.days.map((day) => ({
                        date: toDbDate(day.date),
                        dailyRate: day.dailyRate,
                        percentageValue: day.percentageValue,
                    })),
                },
            },
            include,
        });
        return toDomain(row);
    }

    async findById(id: string): Promise<Booking | null> {
        const row = await prisma.booking.findUnique({ where: { id }, include });
        return row ? toDomain(row) : null;
    }

    async findByIds(ids: string[]): Promise<Booking[]> {
        if (ids.length === 0) return [];
        const rows = await prisma.booking.findMany({ where: { id: { in: ids } }, include });
        return rows.map(toDomain);
    }

    async findFinishedApprovedMissingReviewRequests(today: string): Promise<Booking[]> {
        const rows = await prisma.booking.findMany({
            where: {
                status: "APPROVED",
                days: { none: { date: { gte: toDbDate(today) } } },
                OR: [
                    { notifications: { none: { type: "REVIEW_REQUESTED", role: "TATTOO_ARTIST" } } },
                    { notifications: { none: { type: "REVIEW_REQUESTED", role: "TATTOO_STUDIO" } } },
                ],
            },
            include,
        });
        return rows.map(toDomain);
    }

    async findByTattooArtistId(tattooArtistId: string): Promise<Booking[]> {
        const rows = await prisma.booking.findMany({ where: { tattooArtistId }, include, orderBy: { createdAt: "desc" } });
        return rows.map(toDomain);
    }

    async findByTattooStudioId(tattooStudioId: string): Promise<Booking[]> {
        const rows = await prisma.booking.findMany({ where: { tattooStudioId }, include, orderBy: { createdAt: "desc" } });
        return rows.map(toDomain);
    }

    async updateStatus(id: string, status: BookingStatus): Promise<Booking> {
        const row = await prisma.booking.update({ where: { id }, data: { status, updatedAt: new Date() }, include });
        return toDomain(row);
    }

    async cancel(id: string, cancellation: BookingCancellation): Promise<Booking> {
        const now = new Date();
        const row = await prisma.booking.update({
            where: { id },
            data: {
                status: cancellation.status,
                cancelledBy: cancellation.cancelledBy,
                cancelledAt: now,
                penaltyPercentage: cancellation.penaltyPercentage,
                penaltyAmount: cancellation.penaltyAmount,
                updatedAt: now,
            },
            include,
        });
        return toDomain(row);
    }

    async countActiveByDate(tattooStudioIds: string[], from: string, to: string): Promise<Map<string, Map<string, number>>> {
        const counts = new Map<string, Map<string, number>>();
        if (tattooStudioIds.length === 0) return counts;

        const rows = await prisma.bookingDay.findMany({
            where: {
                date: { gte: toDbDate(from), lte: toDbDate(to) },
                booking: { tattooStudioId: { in: tattooStudioIds }, status: { in: ACTIVE_BOOKING_STATUSES } },
            },
            select: { date: true, booking: { select: { tattooStudioId: true } } },
        });

        for (const row of rows) {
            const byDate = counts.get(row.booking.tattooStudioId) ?? new Map<string, number>();
            const date = fromDbDate(row.date);
            byDate.set(date, (byDate.get(date) ?? 0) + 1);
            counts.set(row.booking.tattooStudioId, byDate);
        }
        return counts;
    }

    async findActiveDatesOfTattooArtist(tattooArtistId: string, dates: string[]): Promise<string[]> {
        const rows = await prisma.bookingDay.findMany({
            where: {
                date: { in: dates.map(toDbDate) },
                booking: { tattooArtistId, status: { in: ACTIVE_BOOKING_STATUSES } },
            },
            select: { date: true },
        });
        return [...new Set(rows.map((row) => fromDbDate(row.date)))].sort();
    }
}
