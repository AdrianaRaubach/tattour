import { CreateUserUseCase } from "../modules/users/application/use-cases/CreateUserUseCase.js";
import { PrismaUserRepository } from "../modules/users/infrastructure/repositories/PrismaUserRepository.js";
import { BcryptPasswordHasher } from "../modules/users/infrastructure/services/BcryptPasswordHasher.js";
import { CreateUserController } from "../modules/users/interfaces/http/controllers/CreateUserController.js";

export const makeDependencies = () => {
  const userRepository = new PrismaUserRepository();
  const passwordHasher = new BcryptPasswordHasher();

  const createUserUseCase = new CreateUserUseCase(userRepository, passwordHasher);

  return {
    createUserController: new CreateUserController(createUserUseCase)
  };
};
