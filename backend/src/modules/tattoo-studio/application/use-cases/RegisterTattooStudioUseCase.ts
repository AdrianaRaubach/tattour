import { Address } from "../../../../shared/domain/entities/Address.js";
import type { AddressProps } from "../../../../shared/domain/entities/Address.js";
import type { CreateUserUseCase } from "../../../users/application/use-cases/CreateUserUseCase.js";
import { User } from "../../../users/domain/entities/User.js";
import { TattooStudio } from "../../domain/entities/TattooStudio.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";
import type { GeoCodingService } from "../../../../shared/domain/services/GeocodingAddress.js";
export type RegisterTattooStudioRequest = {
    tattooStudioName: string;
    email: string;
    cnpj: string;
    password: string;
    address: AddressProps;
};

export class CnpjAlreadyInUseError extends Error {
    constructor() {
        super("Cnpj já está em uso");
    }
}

export class RegisterTattooStudioUseCase {
    constructor(
        private readonly createUserUseCase: CreateUserUseCase,
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly geocodingService: GeoCodingService,
    ) {}

    async execute(request: RegisterTattooStudioRequest): Promise<{user: User; studio: TattooStudio}> {
        const cnpj = request.cnpj.replace(/\D/g,"");
        const existingBycnpj = await this.tattooStudioRepository.findByCnpj(cnpj);
        if (existingBycnpj) {
            throw new CnpjAlreadyInUseError();
        }
        const user = await this.createUserUseCase.execute({
            email: request.email,
            password: request.password
        });
        const coordinates = await this.geocodingService.geocode(request.address);
        const address = Address.create({...request.address, ...coordinates});
        const studio = TattooStudio.create({ userId: user.id, address, cnpj, tattooStudioName: request.tattooStudioName });

        const createdStudio = await this.tattooStudioRepository.create(studio);

        return { user, studio: createdStudio };
    }

}
