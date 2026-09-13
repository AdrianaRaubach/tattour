import { Address } from "../../../../shared/domain/entities/Address.js";
import type { AddressProps } from "../../../../shared/domain/entities/Address.js";
import { TattooArtist } from "../../domain/entities/TattooArtist.js";
import type { TattooArtistRepository } from "../../domain/repositories/TattooArtistRepository.js";
import { UserNotFoundError } from "../../../users/domain/errors/UserNotFoundError.js";
import { UserRepository } from "../../../users/domain/repositories/UserRepository.js";

export type AddTattooArtistRequest = {
    userId: string;
    name: string;
    cpf: string;
    address: AddressProps;
};


export class CpfAlreadyInUseError extends Error {
    constructor() {
        super("Cpf já está em uso");
    }
}

export class TattooArtistAlreadyExistisError extends Error {
    constructor() {
        super("Este usuário já possui um perfil de tatuador");
    }
}

export class AddTattooArtistUseCase {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly tattooArtistRepository: TattooArtistRepository
    ) {}

    async execute(request: AddTattooArtistRequest): Promise<TattooArtist> {
        const user = await this.userRepository.findById(request.userId);
        if(!user) {
            throw new UserNotFoundError();
        }

        const cpf = request.cpf.replace(/\D/g,"");
        const existingByCpf = await this.tattooArtistRepository.findByCpf(cpf);
        if (existingByCpf && existingByCpf.userId !== request.userId) {
            throw new CpfAlreadyInUseError();
        }

        const existingByUserId = await this.tattooArtistRepository.findByUserId(request.userId);

        if(existingByUserId) {
            if (existingByUserId.deletedAt == null) {
                throw new TattooArtistAlreadyExistisError()
            }

            const address = Address.create({
                ...request.address,
                id: existingByUserId.address.id,
                createdAt: existingByUserId.address.createdAt
            })

            const restoredArtist = TattooArtist.create({
                id: existingByUserId.id,
                userId: request.userId,
                name: request.name,
                cpf,
                address,
                createdAt: existingByUserId.createdAt,
                deletedAt: null
            })

            return this.tattooArtistRepository.update(restoredArtist)
        }

        const address = Address.create(request.address);
        const artist = TattooArtist.create({ userId: request.userId, name: request.name, cpf, address });

        return this.tattooArtistRepository.create(artist);
    }

}
