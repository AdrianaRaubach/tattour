import type { EventBus } from "../../../shared/domain/events/EventBus.js";
import type { Booking } from "../../booking/domain/entities/Booking.js";
import type { TattooArtistRepository } from "../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import type { NotificationType } from "../domain/entities/Notification.js";
import type { NotificationCreator } from "./NotificationCreator.js";

export class BookingNotificationSubscriber {
    constructor(
        private readonly notificationCreator: NotificationCreator,
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly tattooArtistRepository: TattooArtistRepository,
    ) {}

    register(eventBus: EventBus): void {
        eventBus.subscribe("booking.requested", ({ booking }) => this.notifyStudio(booking, "BOOKING_REQUESTED"));

        eventBus.subscribe("booking.status-changed", ({ booking, action }) => {
            if (action === "no-show") return this.notifyTattooArtist(booking, "BOOKING_NO_SHOW");
            if (action === "cancel") {
                return booking.cancelledBy === "TATTOO_STUDIO"
                    ? this.notifyTattooArtist(booking, "BOOKING_CANCELLED")
                    : this.notifyStudio(booking, "BOOKING_CANCELLED");
            }
            return this.notifyTattooArtist(booking, action === "approve" ? "BOOKING_APPROVED" : "BOOKING_REJECTED");
        });
    }

    private async notifyStudio(booking: Booking, type: NotificationType): Promise<void> {
        const studio = await this.tattooStudioRepository.findById(booking.tattooStudioId);
        if (!studio) return;

        await this.notificationCreator.create([
            { userId: studio.userId, role: "TATTOO_STUDIO", type, bookingId: booking.id },
        ]);
    }

    private async notifyTattooArtist(booking: Booking, type: NotificationType): Promise<void> {
        const artist = await this.tattooArtistRepository.findById(booking.tattooArtistId);
        if (!artist) return;

        await this.notificationCreator.create([
            { userId: artist.userId, role: "TATTOO_ARTIST", type, bookingId: booking.id },
        ]);
    }
}
