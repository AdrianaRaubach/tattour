import { todayInBrazil } from "../../../../shared/domain/dates.js";
import { counterpartName } from "../../../booking/application/bookingAccess.js";
import type { Booking } from "../../../booking/domain/entities/Booking.js";
import type { ProfileRole } from "../../../booking/domain/entities/BookingReview.js";
import type { BookingRepository } from "../../../booking/domain/repositories/BookingRepository.js";
import type { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import type { ChatConversation } from "../../domain/entities/ChatMessage.js";
import type { ChatMessageRepository } from "../../domain/repositories/ChatMessageRepository.js";
import { chatStateOf } from "../../domain/services/chatWindow.js";

type Participation = { booking: Booking; role: ProfileRole };

export class ListChatsUseCase {
    constructor(
        private readonly bookingRepository: BookingRepository,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly chatMessageRepository: ChatMessageRepository,
    ) {}

    async execute(userId: string): Promise<ChatConversation[]> {
        const participations = await this.findParticipations(userId);
        const bookingIds = participations.map(({ booking }) => booking.id);

        const [lastByBooking, unreadRows] = await Promise.all([
            this.chatMessageRepository.findLastByBookingIds(bookingIds),
            this.chatMessageRepository.countUnreadByBookingIds(bookingIds),
        ]);
        const today = todayInBrazil();

        const conversations = participations.flatMap(({ booking, role }) => {
            const state = chatStateOf(booking, today);
            const lastMessage = lastByBooking.get(booking.id) ?? null;
            if (!state.open && !lastMessage) return [];

            const unreadCount = unreadRows
                .filter((row) => row.bookingId === booking.id && row.senderRole !== role)
                .reduce((sum, row) => sum + row.count, 0);

            return [{
                bookingId: booking.id,
                role,
                counterpartName: counterpartName(booking, role),
                open: state.open,
                closedReason: state.closedReason,
                unreadCount,
                lastMessage,
            }];
        });

        const activityOf = (conversation: ChatConversation, booking: Booking | undefined) =>
            (conversation.lastMessage?.createdAt ?? booking?.createdAt ?? new Date(0)).getTime();
        const bookingsById = new Map(participations.map(({ booking }) => [booking.id, booking]));

        return conversations.sort(
            (a, b) => activityOf(b, bookingsById.get(b.bookingId)) - activityOf(a, bookingsById.get(a.bookingId)),
        );
    }

    private async findParticipations(userId: string): Promise<Participation[]> {
        const [artist, studio] = await Promise.all([
            this.tattooArtistRepository.findByUserId(userId),
            this.tattooStudioRepository.findByUserId(userId),
        ]);

        const participations: Participation[] = [];
        if (artist && !artist.deletedAt) {
            const bookings = await this.bookingRepository.findByTattooArtistId(artist.id);
            participations.push(...bookings.map((booking) => ({ booking, role: "TATTOO_ARTIST" as const })));
        }
        if (studio && !studio.deletedAt) {
            const bookings = await this.bookingRepository.findByTattooStudioId(studio.id);
            participations.push(...bookings.map((booking) => ({ booking, role: "TATTOO_STUDIO" as const })));
        }
        return participations;
    }
}
