import { ArtistPhotoNotFoundError } from "../../domain/errors/ArtistPhotoErrors.js";
import type { TattooArtistProfileRepository } from "../../domain/repositories/TattooArtistProfileRepository.js";
import type { TattooArtistRepository } from "../../domain/repositories/TattooArtistRepository.js";
import { assertArtistOwner } from "../artistProfileSupport.js";

export class DeletePortfolioPhotoUseCase {
    constructor(
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooArtistProfileRepository: TattooArtistProfileRepository,
    ) {}

    async execute(request: { photoId: string; userId: string }): Promise<void> {
        const tattooArtistId = await this.tattooArtistProfileRepository.findPortfolioPhotoOwnerId(request.photoId);
        if (!tattooArtistId) {
            throw new ArtistPhotoNotFoundError();
        }
        await assertArtistOwner(this.tattooArtistRepository, request.userId, tattooArtistId);

        await this.tattooArtistProfileRepository.deletePortfolioPhoto(request.photoId);
    }
}
