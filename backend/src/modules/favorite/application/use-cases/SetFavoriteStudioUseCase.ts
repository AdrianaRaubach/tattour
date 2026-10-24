import { ForbiddenError } from "../../../../shared/errors/ForbiddenError.js";
import type { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import { TattooStudioNotFoundError } from "../../../tattoo-studio/domain/errors/TattooStudioNotFoundError.js";
import type { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import type { FavoriteStudioRepository } from "../../domain/repositories/FavoriteStudioRepository.js";

export class SetFavoriteStudioUseCase {
    constructor(
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly favoriteStudioRepository: FavoriteStudioRepository,
    ) {}

    async execute(request: { userId: string; tattooStudioId: string; favorited: boolean }): Promise<{ favorited: boolean }> {
        const tattooArtist = await this.tattooArtistRepository.findByUserId(request.userId);
        if (!tattooArtist || tattooArtist.deletedAt) {
            throw new ForbiddenError("Apenas tatuadores podem favoritar estúdios");
        }

        if (request.favorited) {
            const studio = await this.tattooStudioRepository.findById(request.tattooStudioId);
            if (!studio) {
                throw new TattooStudioNotFoundError();
            }
            await this.favoriteStudioRepository.add(tattooArtist.id, studio.id);
        } else {
            await this.favoriteStudioRepository.remove(tattooArtist.id, request.tattooStudioId);
        }

        return { favorited: request.favorited };
    }
}
