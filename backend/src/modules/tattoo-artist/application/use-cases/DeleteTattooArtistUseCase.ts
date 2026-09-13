import { TattooArtistNotFoundError } from "../../domain/errors/TattooArtistNotFoundError.js";
import { TattooArtistRepository } from "../../domain/repositories/TattooArtistRepository.js";

export class DeleteTattooArtistUseCase {
    constructor(private readonly tatooArtistRepository: TattooArtistRepository) {}

    async execute(id: string): Promise<void> {
        const existing = await this.tatooArtistRepository.findById(id);
        if (!existing) {
            throw new TattooArtistNotFoundError();
        }

        await this.tatooArtistRepository.delete(id);
    }
}