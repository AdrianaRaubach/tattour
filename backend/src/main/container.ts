import { RegisterTattooArtistUseCase } from "../modules/tattoo-artist/application/use-cases/RegisterTattooArtistUseCase.js";
import { PrismaTattooArtistRepository } from "../modules/tattoo-artist/infrastructure/repositories/PrismaTattooArtistRepository.js";
import { RegisterTattooArtistController } from "../modules/tattoo-artist/interfaces/http/controllers/RegisterTattooArtistController.js";
import { CreateUserUseCase } from "../modules/users/application/use-cases/CreateUserUseCase.js";
import { PrismaUserRepository } from "../modules/users/infrastructure/repositories/PrismaUserRepository.js";
import { BcryptPasswordHasher } from "../modules/users/infrastructure/services/BcryptPasswordHasher.js";
import { CreateUserController } from "../modules/users/interfaces/http/controllers/CreateUserController.js";

export const makeDependencies = () => {
  const userRepository = new PrismaUserRepository();
  const passwordHasher = new BcryptPasswordHasher();

  const createUserUseCase = new CreateUserUseCase(userRepository, passwordHasher);
  const createUserController = new CreateUserController(createUserUseCase);
  
  const tattooArtistRepository = new PrismaTattooArtistRepository();
  const registerTattooArtistUseCase = new RegisterTattooArtistUseCase(createUserUseCase, tattooArtistRepository);
  const registerTattooArtistController = new RegisterTattooArtistController(registerTattooArtistUseCase)
  
  return {
    createUserController,
    registerTattooArtistController,
  };
};
