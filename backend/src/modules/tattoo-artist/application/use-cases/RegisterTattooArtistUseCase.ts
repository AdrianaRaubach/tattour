import { Address } from "../../../../shared/domain/entities/Address.js";
import type { AddressProps } from "../../../../shared/domain/entities/Address.js";
import type { CreateUserUseCase } from "../../../users/application/use-cases/CreateUserUseCase.js";
import type { User } from "../../../users/domain/entities/User.js";
import { TattooArtist } from "../../domain/entities/TattooArtist.js";
import type { TattooArtistRepository } from "../../domain/repositories/TattooArtistRepository.js";

export type RegisterTattooArtistRequest = {
  name: string;
  email: string;
  cpf: string;
  password: string;
  address: AddressProps;
};

export class RegisterTattooArtistUseCase {
    constructor(
        private readonly createUserUseCase: CreateUserUseCase,
        private readonly tattooArtistRepository: TattooArtistRepository
    ) {}

    async execute(request: RegisterTattooArtistRequest): Promise<{user: User; artist: TattooArtist}> {
        const user = await this.createUserUseCase.execute({
            name: request.name,
            email: request.email,
            cpf: request.cpf,
            password: request.password
        });
        const address = Address.create(request.address);
        const artist = TattooArtist.create({ userId: user.id, address });

        const createdArtist = await this.tattooArtistRepository.create(artist);

        return {user, artist: createdArtist };
    }

}
