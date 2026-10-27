import type { TattooArtistPortfolio } from "../../domain/entities/TattooArtistProfile.js";
import { TattooArtistNotFoundError } from "../../domain/errors/TattooArtistNotFoundError.js";
import type { TattooArtistProfileRepository } from "../../domain/repositories/TattooArtistProfileRepository.js";
import type { TattooArtistRepository } from "../../domain/repositories/TattooArtistRepository.js";

export class GetTattooArtistPortfolioUseCase {
    constructor(
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooArtistProfileRepository: TattooArtistProfileRepository,
    ) {}

    async execute(tattooArtistId: string): Promise<TattooArtistPortfolio> {
        const artist = await this.tattooArtistRepository.findById(tattooArtistId);
        if (!artist) {
            throw new TattooArtistNotFoundError();
        }

        return this.tattooArtistProfileRepository.findPortfolio(tattooArtistId);
    }
}
