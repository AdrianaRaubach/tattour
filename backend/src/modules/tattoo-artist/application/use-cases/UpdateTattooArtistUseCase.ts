import { Address } from "../../../../shared/domain/entities/Address.js";
import type { AddressProps } from "../../../../shared/domain/entities/Address.js";
import { TattooArtistNotFoundError } from "../../../tattoo-artist/domain/errors/TattooArtistNotFoundError.js";
import { TattooArtist } from "../../domain/entities/TattooArtist.js";
import type { TattooArtistRepository } from "../../domain/repositories/TattooArtistRepository.js";

export type UpdateTattooArtistRequest = {
    id: string;
    name: string;
    cpf: string;
    address: AddressProps;
};


export class CpfBelongsToAnotherUserError extends Error {
    constructor() {
        super("Cpf pertence a outro usuário");
    }
}

export class UpdateTattooArtistUseCase {
    constructor(
        private readonly tattooArtistRepository: TattooArtistRepository
    ) {}

    async execute(request: UpdateTattooArtistRequest): Promise<{artist: TattooArtist}> {
        const existing = await this.tattooArtistRepository.findById(request.id);
        if(!existing) {
            throw new TattooArtistNotFoundError();
        }
        const cpf = request.cpf.replace(/\D/g,"");
        const existingByCpf = await this.tattooArtistRepository.findByCpf(cpf);
        if (existingByCpf && existingByCpf.id !== request.id) {
            throw new CpfBelongsToAnotherUserError();
        }
        const address = Address.create({
            ...request.address,
            id: existing.address.id,
            createdAt: existing.address.createdAt
        });
        const artist = TattooArtist.create({
            id: existing.id,
            userId: existing.userId,
            name: request.name,
            address,
            cpf: cpf,
            createdAt: existing.createdAt 
        });

        const updatedArtist = await this.tattooArtistRepository.update(artist);

        return { artist: updatedArtist };
    }

}
