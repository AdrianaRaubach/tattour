import { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import type { User } from "../../domain/entities/User.js";
import type { UserRepository } from "../../domain/repositories/UserRepository.js";
import type { PasswordHasher } from "../../domain/services/PasswordHasher.js";
import type { TokenService } from "../../domain/services/TokenService.js";

export type LoginRequest = {
    email: string;
    password: string;
};

export class InvalidCredentialsError extends Error {
    constructor() {
        super("E-mail ou senha inválidos")
    }
}

export class LoginUseCase {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly passwordHasher: PasswordHasher,
        private readonly tokenService: TokenService
    ) {}
    
    async execute(request: LoginRequest): Promise<{ user: User; token: string, tattooStudioId: string | null, tattooArtistId: string | null }> {
        const email = request.email.trim().toLocaleLowerCase();
        const user = await this.userRepository.findByEmail(email);
        if (!user) {
            throw new InvalidCredentialsError();
        }
        
        const passwordMatches = await this.passwordHasher.compare(request.password, user.passwordHash);
        if (!passwordMatches) {
            throw new InvalidCredentialsError();
        }
        const [tattooArtist, tattooStudio] =  await Promise.all([
            this.tattooArtistRepository.findByUserId(user.id),
            this.tattooStudioRepository.findByUserId(user.id)
        ])

        const tattooArtistId = tattooArtist && !tattooArtist.deletedAt ? tattooArtist?.id : null;
        const tattooStudioId = tattooStudio && !tattooStudio.deletedAt ? tattooStudio?.id : null;
        const token = this.tokenService.sign({ userId: user.id });
        console.log("LOGIN" , { userId: user.id, tattooArtist, tattooStudio, tattooArtistId, tattooStudioId})

        return { user, token, tattooStudioId , tattooArtistId };
    }


}
