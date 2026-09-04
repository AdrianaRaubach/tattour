import { Address } from "../../../../shared/domain/entities/Address.js";
import type { AddressProps } from "../../../../shared/domain/entities/Address.js";
import type { CreateUserUseCase } from "../../../users/application/use-cases/CreateUserUseCase.js";
import { User } from "../../../users/domain/entities/User.js";
import { TattooStudio } from "../../domain/entities/TattooStudio.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";

export type RegisterTattooStudioRequest = {
    tattooStudioName: string;
    email: string;
    cpfOrCnpj: string;
    password: string;
    address: AddressProps;
};

export class CpfOrCnpjAlreadyInUseError extends Error {
    constructor() {
        super("Cpf/Cnpj já está em uso");
    }
}

export class RegisterTattooStudioUseCase {
    constructor(
        private readonly createUserUseCase: CreateUserUseCase,
        private readonly tattooStudioRepository: TattooStudioRepository
    ) {}

    async execute(request: RegisterTattooStudioRequest): Promise<{user: User; studio: TattooStudio}> {
        const cpfOrCnpj = request.cpfOrCnpj.replace(/\D/g,"");
        const existingByCpfOrCnpj = await this.tattooStudioRepository.findByCpfOrCnpj(cpfOrCnpj);
        if (existingByCpfOrCnpj) {
            throw new CpfOrCnpjAlreadyInUseError();
        }
        const user = await this.createUserUseCase.execute({
            email: request.email,
            password: request.password
        });
        const address = Address.create(request.address);
        const studio = TattooStudio.create({ userId: user.id, address, cpfOrCnpj, tattooStudioName: request.tattooStudioName });

        const createdStudio = await this.tattooStudioRepository.create(studio);

        return { user, studio: createdStudio };
    }

}
