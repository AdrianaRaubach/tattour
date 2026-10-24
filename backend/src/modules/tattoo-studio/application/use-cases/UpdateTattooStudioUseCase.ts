import { Address } from "../../../../shared/domain/entities/Address.js";
import type { AddressProps } from "../../../../shared/domain/entities/Address.js";
import { TattooStudioNotFoundError } from "../../../tattoo-studio/domain/errors/TattooStudioNotFoundError.js";
import { TattooStudio } from "../../domain/entities/TattooStudio.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";
import type { GeoCodingService } from "../../../../shared/domain/services/GeocodingAddress.js";
export type UpdateTattooStudioRequest = {
    id: string;
    tattooStudioName: string;
    cnpj: string;
    address: AddressProps;
};


export class CnpjBelongsToAnotherUserError extends Error {
    constructor() {
        super("Cnpj pertence a outro usuário");
    }
}

export class UpdateTattooStudioUseCase {
    constructor(
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly geocodingService: GeoCodingService,
    ) {}

    async execute(request: UpdateTattooStudioRequest): Promise<{studio: TattooStudio}> {
        const existing = await this.tattooStudioRepository.findById(request.id);
        if(!existing) {
            throw new TattooStudioNotFoundError();
        }
        const cnpj = request.cnpj.replace(/\D/g,"");
        const existingBycnpj = await this.tattooStudioRepository.findByCnpj(cnpj);
        if (existingBycnpj && existingBycnpj.id !== request.id) {
            throw new CnpjBelongsToAnotherUserError();
        }

        const coordinates = await this.geocodingService.geocode(request.address);
        const address = Address.create({
            ...request.address,
            ...coordinates,
            id: existing.address.id,
            createdAt: existing.address.createdAt
        });
        const studio = TattooStudio.create({
            id: existing.id,
            userId: existing.userId,
            tattooStudioName: request.tattooStudioName,
            address,
            description: existing.description,
            capacity: existing.capacity,
            cnpj: cnpj,
            createdAt: existing.createdAt 
        });

        const updatedStudio = await this.tattooStudioRepository.update(studio);

        return { studio: updatedStudio };
    }

}
