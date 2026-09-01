import { GetTattooArtistUseCase } from "../modules/tattoo-artist/application/use-cases/GetTattooArtistUseCase.js";
import { ListTattooArtistsUseCase } from "../modules/tattoo-artist/application/use-cases/ListTattooArtistsUseCase.js";
import { RegisterTattooArtistUseCase } from "../modules/tattoo-artist/application/use-cases/RegisterTattooArtistUseCase.js";
import { PrismaTattooArtistRepository } from "../modules/tattoo-artist/infrastructure/repositories/PrismaTattooArtistRepository.js";
import { GetTattooArtistController } from "../modules/tattoo-artist/interfaces/http/controllers/GetTattooArtistController.js";
import { ListTattooArtistsController } from "../modules/tattoo-artist/interfaces/http/controllers/ListTattooArtistsController.js";
import { RegisterTattooArtistController } from "../modules/tattoo-artist/interfaces/http/controllers/RegisterTattooArtistController.js";
import { CreateUserUseCase } from "../modules/users/application/use-cases/CreateUserUseCase.js";
import { PrismaUserRepository } from "../modules/users/infrastructure/repositories/PrismaUserRepository.js";
import { BcryptPasswordHasher } from "../modules/users/infrastructure/services/BcryptPasswordHasher.js";

export const makeDependencies = () => {
  const userRepository = new PrismaUserRepository();
  const passwordHasher = new BcryptPasswordHasher();

  const createUserUseCase = new CreateUserUseCase(userRepository, passwordHasher);
  
  const tattooArtistRepository = new PrismaTattooArtistRepository();
  const registerTattooArtistUseCase = new RegisterTattooArtistUseCase(createUserUseCase, tattooArtistRepository);
  const registerTattooArtistController = new RegisterTattooArtistController(registerTattooArtistUseCase)

  const listTattooArtistsUseCase = new ListTattooArtistsUseCase(tattooArtistRepository)
  const listTattooArtistsController = new ListTattooArtistsController(listTattooArtistsUseCase)

  const getTattooArtistsUseCase = new GetTattooArtistUseCase(tattooArtistRepository)
  const getTattooArtistController = new GetTattooArtistController(getTattooArtistsUseCase)


  return {
    registerTattooArtistController,
    listTattooArtistsController,
    getTattooArtistController,
  };
};
