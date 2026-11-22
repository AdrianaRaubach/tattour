import { prisma } from "../../../../shared/database/prisma.js";
import type { ProfileRole } from "../../../booking/domain/entities/BookingReview.js";
import type { ChatMessage, ChatMessagePage, NewChatMessage, UnreadByRole } from "../../domain/entities/ChatMessage.js";
import type { ChatMessageRepository } from "../../domain/repositories/ChatMessageRepository.js";

export class PrismaChatMessageRepository implements ChatMessageRepository {
    async create(message: NewChatMessage): Promise<ChatMessage> {
        return prisma.chatMessage.create({ data: message });
    }

    async findPage(bookingId: string, limit: number, before?: string): Promise<ChatMessagePage> {
        const rows = await prisma.chatMessage.findMany({
            where: { bookingId },
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            take: limit + 1,
            ...(before ? { cursor: { id: before }, skip: 1 } : {}),
        });

        const hasMore = rows.length > limit;
        return { messages: rows.slice(0, limit).reverse(), hasMore };
    }

    async markRead(bookingId: string, readerRole: ProfileRole, readAt: Date): Promise<number> {
        const result = await prisma.chatMessage.updateMany({
            where: { bookingId, readAt: null, senderRole: { not: readerRole } },
            data: { readAt },
        });
        return result.count;
    }

    async countSince(bookingId: string, senderRole: ProfileRole, since: Date): Promise<number> {
        return prisma.chatMessage.count({ where: { bookingId, senderRole, createdAt: { gte: since } } });
    }

    async findLastByBookingIds(bookingIds: string[]): Promise<Map<string, ChatMessage>> {
        if (bookingIds.length === 0) return new Map();

        const rows = await prisma.chatMessage.findMany({
            where: { bookingId: { in: bookingIds } },
            orderBy: [{ bookingId: "asc" }, { createdAt: "desc" }, { id: "desc" }],
            distinct: ["bookingId"],
        });
        return new Map(rows.map((row) => [row.bookingId, row]));
    }

    async countUnreadByBookingIds(bookingIds: string[]): Promise<UnreadByRole[]> {
        if (bookingIds.length === 0) return [];

        const groups = await prisma.chatMessage.groupBy({
            by: ["bookingId", "senderRole"],
            where: { bookingId: { in: bookingIds }, readAt: null },
            _count: { _all: true },
        });
        return groups.map((group) => ({
            bookingId: group.bookingId,
            senderRole: group.senderRole,
            count: group._count._all,
        }));
    }
}
