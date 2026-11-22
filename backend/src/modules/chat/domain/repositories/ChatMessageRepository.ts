import type { ProfileRole } from "../../../booking/domain/entities/BookingReview.js";
import type { ChatMessage, ChatMessagePage, NewChatMessage, UnreadByRole } from "../entities/ChatMessage.js";

export interface ChatMessageRepository {
    create(message: NewChatMessage): Promise<ChatMessage>;
    findPage(bookingId: string, limit: number, before?: string): Promise<ChatMessagePage>;
    markRead(bookingId: string, readerRole: ProfileRole, readAt: Date): Promise<number>;
    countSince(bookingId: string, senderRole: ProfileRole, since: Date): Promise<number>;
    findLastByBookingIds(bookingIds: string[]): Promise<Map<string, ChatMessage>>;
    countUnreadByBookingIds(bookingIds: string[]): Promise<UnreadByRole[]>;
}
