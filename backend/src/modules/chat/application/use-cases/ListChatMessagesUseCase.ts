import { todayInBrazil } from "../../../../shared/domain/dates.js";
import { counterpartName, resolveParticipantRole } from "../../../booking/application/bookingAccess.js";
import type { ProfileRole } from "../../../booking/domain/entities/BookingReview.js";
import { BookingNotFoundError } from "../../../booking/domain/errors/BookingErrors.js";
import type { BookingRepository } from "../../../booking/domain/repositories/BookingRepository.js";
import type { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import type { ChatClosedReason, ChatMessage } from "../../domain/entities/ChatMessage.js";
import type { ChatMessageRepository } from "../../domain/repositories/ChatMessageRepository.js";
import { chatStateOf } from "../../domain/services/chatWindow.js";
import { parseChatCursor, parseChatLimit } from "../chatInput.js";

export type ChatMessagesResult = {
    messages: ChatMessage[];
    hasMore: boolean;
    chat: {
        bookingId: string;
        viewerRole: ProfileRole;
        counterpartName: string;
        open: boolean;
        closedReason: ChatClosedReason | null;
    };
};

export class ListChatMessagesUseCase {
    constructor(
        private readonly bookingRepository: BookingRepository,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly chatMessageRepository: ChatMessageRepository,
    ) {}

    async execute(request: { bookingId: string; userId: string; before?: unknown; limit?: unknown }): Promise<ChatMessagesResult> {
        const booking = await this.bookingRepository.findById(request.bookingId);
        if (!booking) {
            throw new BookingNotFoundError();
        }

        const viewerRole = await resolveParticipantRole(
            request.userId,
            booking,
            this.tattooArtistRepository,
            this.tattooStudioRepository,
        );

        const page = await this.chatMessageRepository.findPage(
            booking.id,
            parseChatLimit(request.limit),
            parseChatCursor(request.before),
        );
        const state = chatStateOf(booking, todayInBrazil());

        return {
            messages: page.messages,
            hasMore: page.hasMore,
            chat: {
                bookingId: booking.id,
                viewerRole,
                counterpartName: counterpartName(booking, viewerRole),
                open: state.open,
                closedReason: state.closedReason,
            },
        };
    }
}
