import type { TattooArtistProfile } from "../../domain/entities/TattooArtistProfile.js";
import type { TattooArtistProfileRepository } from "../../domain/repositories/TattooArtistProfileRepository.js";
import type { TattooArtistRepository } from "../../domain/repositories/TattooArtistRepository.js";
import { assertArtistOwner, parseBiography } from "../artistProfileSupport.js";
import { GetTattooArtistProfileUseCase } from "./GetTattooArtistProfileUseCase.js";

export class UpdateTattooArtistBiographyUseCase {
    constructor(
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooArtistProfileRepository: TattooArtistProfileRepository,
    ) {}

    async execute(request: { tattooArtistId: string; userId: string; biography: unknown }): Promise<TattooArtistProfile> {
        await assertArtistOwner(this.tattooArtistRepository, request.userId, request.tattooArtistId);

        await this.tattooArtistProfileRepository.updateBiography(request.tattooArtistId, parseBiography(request.biography));

        return new GetTattooArtistProfileUseCase(this.tattooArtistRepository, this.tattooArtistProfileRepository)
            .execute(request.tattooArtistId);
    }
}
