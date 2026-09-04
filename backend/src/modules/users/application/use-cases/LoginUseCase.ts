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
        private readonly passwordHasher: PasswordHasher,
        private readonly tokenService: TokenService
    ) {}
    
    async execute(request: LoginRequest): Promise<{ user: User; token: string }> {
        const user = await this.userRepository.findByEmail(request.email);
        if (!user) {
            throw new InvalidCredentialsError();
        }
        
        const passwordMatches = await this.passwordHasher.compare(request.password, user.passwordHash);
        if (!passwordMatches) {
            throw new InvalidCredentialsError();
        }

        const token = this.tokenService.sign({ userId: user.id });

        return { user, token };
    }


}
