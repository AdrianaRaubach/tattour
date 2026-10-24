import { Address } from "../../../../shared/domain/entities/Address.js";
import type { AddressProps } from "../../../../shared/domain/entities/Address.js";
import { TattooStudio } from "../../domain/entities/TattooStudio.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";
import { UserNotFoundError } from "../../../users/domain/errors/UserNotFoundError.js";
import { UserRepository } from "../../../users/domain/repositories/UserRepository.js";
import type { GeoCodingService } from "../../../../shared/domain/services/GeocodingAddress.js";

export type AddTattooStudioRequest = {
    userId: string;
    tattooStudioName: string;
    cnpj: string;
    address: AddressProps;
};


export class CnpjAlreadyInUseError extends Error {
    constructor() {
        super("Cnpj já está em uso");
    }
}

export class TattooStudioAlreadyExistisError extends Error {
    constructor() {
        super("Este usuário já possui um perfil de estúdio");
    }
}

export class AddTattooStudioUseCase {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly geocodingService: GeoCodingService,

    ) {}

    async execute(request: AddTattooStudioRequest): Promise<TattooStudio> {
        const user = await this.userRepository.findById(request.userId);
        if(!user) {
            throw new UserNotFoundError();
        }

        const cnpj = request.cnpj.replace(/\D/g,"");
        const existingByCnpj = await this.tattooStudioRepository.findByCnpj(cnpj);
        if (existingByCnpj && existingByCnpj.userId !== request.userId) {
            throw new CnpjAlreadyInUseError();
        }

        const existingByUserId = await this.tattooStudioRepository.findByUserId(request.userId);

        if(existingByUserId) {
            if (existingByUserId.deletedAt == null) {
                throw new TattooStudioAlreadyExistisError()
            }

            const coordinates = await this.geocodingService.geocode(request.address);

            const address = Address.create({
                ...request.address,
                ...coordinates,
                id: existingByUserId.address.id,
                createdAt: existingByUserId.address.createdAt
            })

            const restoredArtist = TattooStudio.create({
                id: existingByUserId.id,
                userId: request.userId,
                tattooStudioName: request.tattooStudioName,
                cnpj,
                address,
                createdAt: existingByUserId.createdAt,
                deletedAt: null
            })

            return this.tattooStudioRepository.update(restoredArtist)
        }

        const coordinates = await this.geocodingService.geocode(request.address);
        const address = Address.create({...request.address, ...coordinates});
        const artist = TattooStudio.create({ userId: request.userId, tattooStudioName: request.tattooStudioName, cnpj, address });

        return this.tattooStudioRepository.create(artist);
    }

}
