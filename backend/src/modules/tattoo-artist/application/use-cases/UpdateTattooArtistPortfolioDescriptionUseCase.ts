import type { TattooArtistPortfolio } from "../../domain/entities/TattooArtistProfile.js";
import type { TattooArtistProfileRepository } from "../../domain/repositories/TattooArtistProfileRepository.js";
import type { TattooArtistRepository } from "../../domain/repositories/TattooArtistRepository.js";
import { assertArtistOwner, parsePortfolioDescription } from "../artistProfileSupport.js";

export class UpdateTattooArtistPortfolioDescriptionUseCase {
    constructor(
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooArtistProfileRepository: TattooArtistProfileRepository,
    ) {}

    async execute(request: { tattooArtistId: string; userId: string; description: unknown }): Promise<TattooArtistPortfolio> {
        await assertArtistOwner(this.tattooArtistRepository, request.userId, request.tattooArtistId);

        await this.tattooArtistProfileRepository.updatePortfolioDescription(
            request.tattooArtistId,
            parsePortfolioDescription(request.description),
        );

        return this.tattooArtistProfileRepository.findPortfolio(request.tattooArtistId);
    }
}
