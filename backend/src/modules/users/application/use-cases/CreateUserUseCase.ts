import { User } from "../../domain/entities/User.js";
import type { UserRepository } from "../../domain/repositories/UserRepository.js";
import type { PasswordHasher } from "../../domain/services/PasswordHasher.js";

export type CreateUserRequest = {
  name: string;
  email: string;
  cpf: string;
  password: string;
};

export class EmailAlreadyInUseError extends Error {
  constructor() {
    super("E-mail já está em uso");
  }
}

export class CpfAlreadyInUseError extends Error {
  constructor() {
    super("CPF já está em uso");
  }
}

export class CreateUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher
  ) {}

  async execute(request: CreateUserRequest): Promise<User> {
    const cpf = request.cpf.replace(/\D/g, "");

    const existingByEmail = await this.userRepository.findByEmail(request.email);
    if (existingByEmail) {
      throw new EmailAlreadyInUseError();
    }

    const existingByCpf = await this.userRepository.findByCpf(cpf);
    if (existingByCpf) {
      throw new CpfAlreadyInUseError();
    }

    const passwordHash = await this.passwordHasher.hash(request.password);

    const user = User.create({
      name: request.name,
      email: request.email,
      cpf,
      passwordHash
    });

    return this.userRepository.create(user);
  }
}
