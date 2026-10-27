import { todayInBrazil } from "../../../shared/domain/dates.js";
import type { BookingRepository } from "../../booking/domain/repositories/BookingRepository.js";
import type { TattooArtistRepository } from "../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import type { NewNotification } from "../domain/entities/Notification.js";
import type { NotificationCreator } from "./NotificationCreator.js";

export class ReviewRequestScheduler {
    private timer: NodeJS.Timeout | null = null;
    private running = false;

    constructor(
        private readonly bookingRepository: BookingRepository,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly notificationCreator: NotificationCreator,
        private readonly intervalMs: number,
    ) {}

    start(): void {
        if (this.timer) return;

        void this.runOnce();
        this.timer = setInterval(() => void this.runOnce(), this.intervalMs);
        this.timer.unref();
    }

    stop(): void {
        if (!this.timer) return;

        clearInterval(this.timer);
        this.timer = null;
    }

    async runOnce(): Promise<void> {
        if (this.running) return;
        this.running = true;

        try {
            const bookings = await this.bookingRepository.findFinishedApprovedMissingReviewRequests(todayInBrazil());
            const notifications: NewNotification[] = [];

            for (const booking of bookings) {
                const [artist, studio] = await Promise.all([
                    this.tattooArtistRepository.findById(booking.tattooArtistId),
                    this.tattooStudioRepository.findById(booking.tattooStudioId),
                ]);

                if (artist) {
                    notifications.push({ userId: artist.userId, role: "TATTOO_ARTIST", type: "REVIEW_REQUESTED", bookingId: booking.id });
                }
                if (studio) {
                    notifications.push({ userId: studio.userId, role: "TATTOO_STUDIO", type: "REVIEW_REQUESTED", bookingId: booking.id });
                }
            }

            await this.notificationCreator.create(notifications);
        } catch (error) {
            console.error(error);
        } finally {
            this.running = false;
        }
    }
}
