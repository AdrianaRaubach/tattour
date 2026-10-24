import { ForbiddenError } from "../../../../shared/errors/ForbiddenError.js";
import type { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import type { Booking } from "../../domain/entities/Booking.js";
import type { BookingRepository } from "../../domain/repositories/BookingRepository.js";

export type BookingProfile = "tattoo-artist" | "tattoo-studio";

export class ListBookingsUseCase {
    constructor(
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly bookingRepository: BookingRepository,
    ) {}

    async execute(userId: string, profile: BookingProfile): Promise<Booking[]> {
        if (profile === "tattoo-artist") {
            const tattooArtist = await this.tattooArtistRepository.findByUserId(userId);
            if (!tattooArtist || tattooArtist.deletedAt) {
                throw new ForbiddenError("Esta conta não tem perfil de tatuador");
            }
            return this.bookingRepository.findByTattooArtistId(tattooArtist.id);
        }

        const studio = await this.tattooStudioRepository.findByUserId(userId);
        if (!studio || studio.deletedAt) {
            throw new ForbiddenError("Esta conta não tem perfil de estúdio");
        }
        return this.bookingRepository.findByTattooStudioId(studio.id);
    }
}
