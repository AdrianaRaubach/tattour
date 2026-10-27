import type { ArtistPhotoFile } from "../../domain/entities/TattooArtistProfile.js";
import { ArtistPhotoNotFoundError } from "../../domain/errors/ArtistPhotoErrors.js";
import type { TattooArtistProfileRepository } from "../../domain/repositories/TattooArtistProfileRepository.js";

export class GetTattooArtistProfilePhotoUseCase {
    constructor(private readonly tattooArtistProfileRepository: TattooArtistProfileRepository) {}

    async execute(tattooArtistId: string): Promise<ArtistPhotoFile> {
        const photo = await this.tattooArtistProfileRepository.findProfilePhotoFile(tattooArtistId);
        if (!photo) {
            throw new ArtistPhotoNotFoundError();
        }
        return photo;
    }
}
