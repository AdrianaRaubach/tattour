import type { TattooArtistProfile } from "../../domain/entities/TattooArtistProfile.js";
import { TattooArtistNotFoundError } from "../../domain/errors/TattooArtistNotFoundError.js";
import type { TattooArtistProfileRepository } from "../../domain/repositories/TattooArtistProfileRepository.js";
import type { TattooArtistRepository } from "../../domain/repositories/TattooArtistRepository.js";

export class GetTattooArtistProfileUseCase {
    constructor(
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooArtistProfileRepository: TattooArtistProfileRepository,
    ) {}

    async execute(tattooArtistId: string): Promise<TattooArtistProfile> {
        const artist = await this.tattooArtistRepository.findById(tattooArtistId);
        const profile = artist ? await this.tattooArtistProfileRepository.findProfile(tattooArtistId) : null;
        if (!artist || !profile) {
            throw new TattooArtistNotFoundError();
        }

        return { id: artist.id, name: artist.name, ...profile };
    }
}
