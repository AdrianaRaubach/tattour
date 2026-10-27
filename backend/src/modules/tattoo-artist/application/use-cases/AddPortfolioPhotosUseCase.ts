import type { TattooArtistPortfolio } from "../../domain/entities/TattooArtistProfile.js";
import type { TattooArtistProfileRepository } from "../../domain/repositories/TattooArtistProfileRepository.js";
import type { TattooArtistRepository } from "../../domain/repositories/TattooArtistRepository.js";
import { assertArtistOwner, parsePhotos } from "../artistProfileSupport.js";

export class AddPortfolioPhotosUseCase {
    constructor(
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooArtistProfileRepository: TattooArtistProfileRepository,
    ) {}

    async execute(request: { tattooArtistId: string; userId: string; photos: unknown }): Promise<TattooArtistPortfolio> {
        await assertArtistOwner(this.tattooArtistRepository, request.userId, request.tattooArtistId);

        await this.tattooArtistProfileRepository.addPortfolioPhotos(request.tattooArtistId, parsePhotos(request.photos));

        return this.tattooArtistProfileRepository.findPortfolio(request.tattooArtistId);
    }
}
