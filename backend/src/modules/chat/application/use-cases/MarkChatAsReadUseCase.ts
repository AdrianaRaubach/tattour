import { resolveParticipantRole } from "../../../booking/application/bookingAccess.js";
import { BookingNotFoundError } from "../../../booking/domain/errors/BookingErrors.js";
import type { BookingRepository } from "../../../booking/domain/repositories/BookingRepository.js";
import type { NotificationRepository } from "../../../notification/domain/repositories/NotificationRepository.js";
import type { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import type { ChatMessageRepository } from "../../domain/repositories/ChatMessageRepository.js";

export class MarkChatAsReadUseCase {
    constructor(
        private readonly bookingRepository: BookingRepository,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly chatMessageRepository: ChatMessageRepository,
        private readonly notificationRepository: NotificationRepository,
    ) {}

    async execute(request: { bookingId: string; userId: string }): Promise<void> {
        const booking = await this.bookingRepository.findById(request.bookingId);
        if (!booking) {
            throw new BookingNotFoundError();
        }

        const readerRole = await resolveParticipantRole(
            request.userId,
            booking,
            this.tattooArtistRepository,
            this.tattooStudioRepository,
        );

        await this.chatMessageRepository.markRead(booking.id, readerRole, new Date());
        await this.notificationRepository.markBookingAsRead(request.userId, booking.id, "NEW_MESSAGE");
    }
}
