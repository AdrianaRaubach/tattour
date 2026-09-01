import { User } from "../../domain/entities/User.js";
import type { UserRepository } from "../../domain/repositories/UserRepository.js";
import type { PasswordHasher } from "../../domain/services/PasswordHasher.js";

export type CreateUserRequest = {
  email: string;
  password: string;
};

export class EmailAlreadyInUseError extends Error {
  constructor() {
    super("E-mail já está em uso");
  }
}

export class CreateUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher
  ) {}

  async execute(request: CreateUserRequest): Promise<User> {

    const existingByEmail = await this.userRepository.findByEmail(request.email);
    if (existingByEmail) {
      throw new EmailAlreadyInUseError();
    }

    const passwordHash = await this.passwordHasher.hash(request.password);

    const user = User.create({
      email: request.email,
      passwordHash
    });

    return this.userRepository.create(user);
  }
}
