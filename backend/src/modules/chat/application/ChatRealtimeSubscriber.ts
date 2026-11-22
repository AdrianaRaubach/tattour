import type { EventBus } from "../../../shared/domain/events/EventBus.js";
import type { RealtimeNotifier } from "../../notification/domain/services/RealtimeNotifier.js";
import type { TattooArtistRepository } from "../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../tattoo-studio/domain/repositories/TattooStudioRepository.js";

export class ChatRealtimeSubscriber {
    constructor(
        private readonly realtimeNotifier: RealtimeNotifier,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooStudioRepository: TattooStudioRepository,
    ) {}

    register(eventBus: EventBus): void {
        eventBus.subscribe("chat.message-sent", async ({ message, booking }) => {
            const [artist, studio] = await Promise.all([
                this.tattooArtistRepository.findById(booking.tattooArtistId),
                this.tattooStudioRepository.findById(booking.tattooStudioId),
            ]);

            const userIds = new Set([artist?.userId, studio?.userId].filter((id): id is string => Boolean(id)));
            for (const userId of userIds) {
                this.realtimeNotifier.notifyUser(userId, { event: "chat.message", message });
            }
        });
    }
}
