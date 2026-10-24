import { ForbiddenError } from "../../../../shared/errors/ForbiddenError.js";
import type { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type {
    SearchTattooStudiosUseCase,
    StudioSearchResult,
} from "../../../tattoo-studio/application/use-cases/SearchTattooStudiosUseCase.js";
import type { FavoriteStudioRepository } from "../../domain/repositories/FavoriteStudioRepository.js";

export class ListFavoriteStudiosUseCase {
    constructor(
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly favoriteStudioRepository: FavoriteStudioRepository,
        private readonly searchTattooStudiosUseCase: SearchTattooStudiosUseCase,
    ) {}

    async execute(userId: string): Promise<StudioSearchResult[]> {
        const tattooArtist = await this.tattooArtistRepository.findByUserId(userId);
        if (!tattooArtist || tattooArtist.deletedAt) {
            throw new ForbiddenError("Apenas tatuadores têm estúdios favoritos");
        }

        const ids = await this.favoriteStudioRepository.findStudioIds(tattooArtist.id);
        if (ids.length === 0) return [];

        const studios = await this.searchTattooStudiosUseCase.execute({ ids }, userId);
        const position = new Map(ids.map((id, index) => [id, index]));
        return studios.sort((a, b) => position.get(a.id)! - position.get(b.id)!);
    }
}
