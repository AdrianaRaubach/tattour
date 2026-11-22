import { todayInBrazil } from "../../../../shared/domain/dates.js";
import type { EventBus } from "../../../../shared/domain/events/EventBus.js";
import { resolveParticipantRole } from "../../../booking/application/bookingAccess.js";
import { BookingNotFoundError } from "../../../booking/domain/errors/BookingErrors.js";
import type { BookingRepository } from "../../../booking/domain/repositories/BookingRepository.js";
import type { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import { CHAT_RATE_LIMIT_MESSAGES, CHAT_RATE_LIMIT_WINDOW_MS } from "../../domain/chatLimits.js";
import type { ChatMessage } from "../../domain/entities/ChatMessage.js";
import { ChatClosedError, TooManyChatMessagesError } from "../../domain/errors/ChatErrors.js";
import type { ChatMessageRepository } from "../../domain/repositories/ChatMessageRepository.js";
import { chatStateOf } from "../../domain/services/chatWindow.js";
import { parseChatMessageBody } from "../chatInput.js";

export class SendChatMessageUseCase {
    constructor(
        private readonly bookingRepository: BookingRepository,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly chatMessageRepository: ChatMessageRepository,
        private readonly eventBus: EventBus,
    ) {}

    async execute(request: { bookingId: string; userId: string; body: unknown }): Promise<ChatMessage> {
        const booking = await this.bookingRepository.findById(request.bookingId);
        if (!booking) {
            throw new BookingNotFoundError();
        }

        const senderRole = await resolveParticipantRole(
            request.userId,
            booking,
            this.tattooArtistRepository,
            this.tattooStudioRepository,
        );

        const state = chatStateOf(booking, todayInBrazil());
        if (!state.open) {
            throw new ChatClosedError(state.closedReason!);
        }

        const body = parseChatMessageBody(request.body);

        const since = new Date(Date.now() - CHAT_RATE_LIMIT_WINDOW_MS);
        const recent = await this.chatMessageRepository.countSince(booking.id, senderRole, since);
        if (recent >= CHAT_RATE_LIMIT_MESSAGES) {
            throw new TooManyChatMessagesError();
        }

        const message = await this.chatMessageRepository.create({ bookingId: booking.id, senderRole, body });
        await this.eventBus.publish("chat.message-sent", { message, booking });

        return message;
    }
}
