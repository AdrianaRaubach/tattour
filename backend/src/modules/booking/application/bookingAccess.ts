import { ForbiddenError } from "../../../shared/errors/ForbiddenError.js";
import type { TattooArtistRepository } from "../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import type { Booking } from "../domain/entities/Booking.js";
import type { ProfileRole } from "../domain/entities/BookingReview.js";

export async function resolveParticipantRole(
    userId: string,
    booking: Booking,
    tattooArtistRepository: TattooArtistRepository,
    tattooStudioRepository: TattooStudioRepository,
): Promise<ProfileRole> {
    const [artist, studio] = await Promise.all([
        tattooArtistRepository.findByUserId(userId),
        tattooStudioRepository.findByUserId(userId),
    ]);

    if (artist && !artist.deletedAt && artist.id === booking.tattooArtistId) return "TATTOO_ARTIST";
    if (studio && !studio.deletedAt && studio.id === booking.tattooStudioId) return "TATTOO_STUDIO";
    throw new ForbiddenError("Você não participa deste agendamento");
}

export function counterpartName(booking: Booking, role: ProfileRole): string {
    return role === "TATTOO_STUDIO" ? booking.tattooArtist.name : booking.tattooStudio.tattooStudioName;
}
