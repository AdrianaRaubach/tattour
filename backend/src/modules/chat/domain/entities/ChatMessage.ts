import type { ProfileRole } from "../../../booking/domain/entities/BookingReview.js";

export type ChatMessage = {
    id: string;
    bookingId: string;
    senderRole: ProfileRole;
    body: string;
    createdAt: Date;
    readAt: Date | null;
};

export type NewChatMessage = {
    bookingId: string;
    senderRole: ProfileRole;
    body: string;
};

export type ChatClosedReason = "FINISHED" | "REJECTED" | "CANCELLED" | "NO_SHOW";

export type ChatState = {
    open: boolean;
    closedReason: ChatClosedReason | null;
};

export type ChatMessagePage = {
    messages: ChatMessage[];
    hasMore: boolean;
};

export type UnreadByRole = {
    bookingId: string;
    senderRole: ProfileRole;
    count: number;
};

export type ChatConversation = {
    bookingId: string;
    role: ProfileRole;
    counterpartName: string;
    open: boolean;
    closedReason: ChatClosedReason | null;
    unreadCount: number;
    lastMessage: ChatMessage | null;
};
