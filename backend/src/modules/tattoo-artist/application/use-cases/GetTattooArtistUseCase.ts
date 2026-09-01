import type { TattooArtist } from "../../domain/entities/TattooArtist.js";
import type { TattooArtistRepository } from "../../domain/repositories/TattooArtistRepository.js";
import { TattooArtistNotFoundError } from "../../domain/errors/TattooArtistNotFoundError.js"

export class GetTattooArtistUseCase {
    constructor(private readonly tattooArtistRepository: TattooArtistRepository) {}

    public async execute(tattooArtistId: string): Promise<TattooArtist | null> {

        const tattooArtist = await this.tattooArtistRepository.findById(tattooArtistId);
        
        if(!tattooArtist) {
            throw new TattooArtistNotFoundError();
        }

        return tattooArtist;
    }
}
