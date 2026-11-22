import type { EventBus } from "../../../shared/domain/events/EventBus.js";
import type { NotificationCreator } from "../../notification/application/NotificationCreator.js";
import type { TattooArtistRepository } from "../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../tattoo-studio/domain/repositories/TattooStudioRepository.js";

export class ChatNotificationSubscriber {
    constructor(
        private readonly notificationCreator: NotificationCreator,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooStudioRepository: TattooStudioRepository,
    ) {}

    register(eventBus: EventBus): void {
        eventBus.subscribe("chat.message-sent", async ({ message, booking }) => {
            if (message.senderRole === "TATTOO_ARTIST") {
                const studio = await this.tattooStudioRepository.findById(booking.tattooStudioId);
                if (!studio) return;

                await this.notificationCreator.bump({
                    userId: studio.userId,
                    role: "TATTOO_STUDIO",
                    type: "NEW_MESSAGE",
                    bookingId: booking.id,
                });
                return;
            }

            const artist = await this.tattooArtistRepository.findById(booking.tattooArtistId);
            if (!artist) return;

            await this.notificationCreator.bump({
                userId: artist.userId,
                role: "TATTOO_ARTIST",
                type: "NEW_MESSAGE",
                bookingId: booking.id,
            });
        });
    }
}
