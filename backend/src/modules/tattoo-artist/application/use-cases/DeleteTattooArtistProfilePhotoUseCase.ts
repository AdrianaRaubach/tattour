import type { TattooArtistProfileRepository } from "../../domain/repositories/TattooArtistProfileRepository.js";
import type { TattooArtistRepository } from "../../domain/repositories/TattooArtistRepository.js";
import { assertArtistOwner } from "../artistProfileSupport.js";

export class DeleteTattooArtistProfilePhotoUseCase {
    constructor(
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooArtistProfileRepository: TattooArtistProfileRepository,
    ) {}

    async execute(request: { tattooArtistId: string; userId: string }): Promise<void> {
        await assertArtistOwner(this.tattooArtistRepository, request.userId, request.tattooArtistId);

        await this.tattooArtistProfileRepository.deleteProfilePhoto(request.tattooArtistId);
    }
}
