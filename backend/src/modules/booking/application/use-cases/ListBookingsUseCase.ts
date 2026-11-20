import { ForbiddenError } from "../../../../shared/errors/ForbiddenError.js";
import type { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import { todayInBrazil } from "../../../../shared/domain/dates.js";
import { toBookingView, type BookingView } from "../bookingView.js";
import type { BookingRepository } from "../../domain/repositories/BookingRepository.js";

export type BookingProfile = "tattoo-artist" | "tattoo-studio";

export class ListBookingsUseCase {
    constructor(
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly bookingRepository: BookingRepository,
    ) {}

    async execute(userId: string, profile: BookingProfile): Promise<BookingView[]> {
        const today = todayInBrazil();
        if (profile === "tattoo-artist") {
            const tattooArtist = await this.tattooArtistRepository.findByUserId(userId);
            if (!tattooArtist || tattooArtist.deletedAt) {
                throw new ForbiddenError("Esta conta não tem perfil de tatuador");
            }
            const bookings = await this.bookingRepository.findByTattooArtistId(tattooArtist.id);
            return bookings.map((booking) => toBookingView(booking, today));
        }

        const studio = await this.tattooStudioRepository.findByUserId(userId);
        if (!studio || studio.deletedAt) {
            throw new ForbiddenError("Esta conta não tem perfil de estúdio");
        }
        const bookings = await this.bookingRepository.findByTattooStudioId(studio.id);
        return bookings.map((booking) => toBookingView(booking, today));
    }
}
