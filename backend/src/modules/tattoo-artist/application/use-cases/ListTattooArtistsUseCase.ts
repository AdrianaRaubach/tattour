import type { TattooArtist } from "../../domain/entities/TattooArtist.js";
import type { TattooArtistRepository } from "../../domain/repositories/TattooArtistRepository.js";

export class ListTattooArtistsUseCase {
    constructor(private readonly tattooArtistRepository: TattooArtistRepository) {}

    public async execute(): Promise<TattooArtist[]> {
        return await this.tattooArtistRepository.findAll();
    }
}