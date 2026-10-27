import type { ArtistPhotoFile } from "../../domain/entities/TattooArtistProfile.js";
import { ArtistPhotoNotFoundError } from "../../domain/errors/ArtistPhotoErrors.js";
import type { TattooArtistProfileRepository } from "../../domain/repositories/TattooArtistProfileRepository.js";

export class GetPortfolioPhotoUseCase {
    constructor(private readonly tattooArtistProfileRepository: TattooArtistProfileRepository) {}

    async execute(photoId: string): Promise<ArtistPhotoFile> {
        const photo = await this.tattooArtistProfileRepository.findPortfolioPhotoFile(photoId);
        if (!photo) {
            throw new ArtistPhotoNotFoundError();
        }
        return photo;
    }
}
