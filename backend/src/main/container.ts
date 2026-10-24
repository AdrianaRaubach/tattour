import { createAuthMiddleware } from "../shared/http/authMiddleware.js";
import { GetTattooArtistUseCase } from "../modules/tattoo-artist/application/use-cases/GetTattooArtistUseCase.js";
import { ListTattooArtistsUseCase } from "../modules/tattoo-artist/application/use-cases/ListTattooArtistsUseCase.js";
import { RegisterTattooArtistUseCase } from "../modules/tattoo-artist/application/use-cases/RegisterTattooArtistUseCase.js";
import { PrismaTattooArtistRepository } from "../modules/tattoo-artist/infrastructure/repositories/PrismaTattooArtistRepository.js";
import { GetTattooArtistController } from "../modules/tattoo-artist/interfaces/http/controllers/GetTattooArtistController.js";
import { ListTattooArtistsController } from "../modules/tattoo-artist/interfaces/http/controllers/ListTattooArtistsController.js";
import { RegisterTattooArtistController } from "../modules/tattoo-artist/interfaces/http/controllers/RegisterTattooArtistController.js";
import { CreateUserUseCase } from "../modules/users/application/use-cases/CreateUserUseCase.js";
import { LoginUseCase } from "../modules/users/application/use-cases/LoginUseCase.js";
import { PrismaUserRepository } from "../modules/users/infrastructure/repositories/PrismaUserRepository.js";
import { BcryptPasswordHasher } from "../modules/users/infrastructure/services/BcryptPasswordHasher.js";
import { JwtTokenService } from "../modules/users/infrastructure/services/JwtTokenService.js";
import { LoginController } from "../modules/users/interfaces/http/controllers/LoginController.js";
import { PrismaTattooStudioRepository } from "../modules/tattoo-studio/infrastructure/repositories/PrismaTattooStudioRepository.js";
import { RegisterTattooStudioController } from "../modules/tattoo-studio/interfaces/http/controllers/RegisterTattooStudioController.js";
import { RegisterTattooStudioUseCase } from "../modules/tattoo-studio/application/use-cases/RegisterTattooStudioUseCase.js";
import { ListTattooStudioController } from "../modules/tattoo-studio/interfaces/http/controllers/ListTattooStudioController.js";
import { GetTattooStudioUseCase } from "../modules/tattoo-studio/application/use-cases/GetTattooStudioUseCase.js";
import { ListTattooStudioUseCase } from "../modules/tattoo-studio/application/use-cases/ListTattooStudioUseCase.js";
import { GetTattooStudioController } from "../modules/tattoo-studio/interfaces/http/controllers/GetTattooStudioController.js";
import { UpdateTattooStudioUseCase } from "../modules/tattoo-studio/application/use-cases/UpdateTattooStudioUseCase.js";
import { UpdateTattooStudioController } from "../modules/tattoo-studio/interfaces/http/controllers/UpdateTattooStudioController.js";
import { UpdateTattooArtistUseCase } from "../modules/tattoo-artist/application/use-cases/UpdateTattooArtistUseCase.js";
import { UpdateTattooArtistController } from "../modules/tattoo-artist/interfaces/http/controllers/UpdateTattooArtistController.js";
import { DeleteTattooStudioUseCase } from "../modules/tattoo-studio/application/use-cases/DeleteTattooStudioUseCase.js";
import { DeleteTattooStudioController } from "../modules/tattoo-studio/interfaces/http/controllers/DeleteTattooStudioController.js";
import { DeleteTattooArtistUseCase } from "../modules/tattoo-artist/application/use-cases/DeleteTattooArtistUseCase.js";
import { DeleteTattooArtistController } from "../modules/tattoo-artist/interfaces/http/controllers/DeleteTattooArtistController.js";
import { AddTattooArtistUseCase } from "../modules/tattoo-artist/application/use-cases/AddTattooArtistUseCase.js";
import { AddTattooArtistController } from "../modules/tattoo-artist/interfaces/http/controllers/AddTattooArtistController.js";
import { AddTattooStudioUseCase } from "../modules/tattoo-studio/application/use-cases/AddTattooStudioUseCase.js";
import { AddTattooStudioController } from "../modules/tattoo-studio/interfaces/http/controllers/AddTattooStudioController.js";
import { UpdateTattooStudioInformationUseCase } from "../modules/tattoo-studio/application/use-cases/UpdateTattooStudioInformationUseCase.js";
import { UpdateTattooStudioInformationController } from "../modules/tattoo-studio/interfaces/http/controllers/UpdateTattooStudioInformationController.js";
import { CreateVacanciesUseCase } from "../modules/vacancy/application/use-cases/CreateVacanciesUseCase.js";
import { PrismaVacancyRepository } from "../modules/vacancy/infrastructure/repositories/PrismaVacancyRepository.js";
import { CreateVacanciesController } from "../modules/vacancy/interfaces/http/controllers/CreateVacanciesController.js";
import { UpdateVacancyUseCase } from "../modules/vacancy/application/use-cases/UpdateVacancyUseCase.js";
import { UpdateVacancyController } from "../modules/vacancy/interfaces/http/controllers/UpdateVacancyController.js";
import { ListVacancyController } from "../modules/vacancy/interfaces/http/controllers/ListVacancyController.js";
import { ListVacancyUseCase } from "../modules/vacancy/application/use-cases/ListVacancyUseCase.js";
import { ListStudiosOnMapUseCase } from "../modules/vacancy/application/use-cases/ListStudiosOnMapUseCase.js";
import { ListStudiosOnMapController } from "../modules/vacancy/interfaces/http/controllers/ListStudiosOnMapController.js";
import { ListVacancyByDateRangeAndTattooStudioUseCase } from "../modules/vacancy/application/use-cases/ListVacancyByDateRangeAndTattooStudioUseCase.js";
import { ListVacancyByDateRangeAndTattooStudioController } from "../modules/vacancy/interfaces/http/controllers/ListVacancyByDateRangeAndTattooStudioController.js";
import { ListVacancyByTattooStudioUseCase } from "../modules/vacancy/application/use-cases/ListVacancyByTattooStudioUseCase.js";
import { ListVacancyByTattooStudioController } from "../modules/vacancy/interfaces/http/controllers/ListVacancyByTattooStudioController.js";
import { DeleteVacancyUseCase } from "../modules/vacancy/application/use-cases/DeleteVacancyUseCase.js";
import { DeleteVacancyController } from "../modules/vacancy/interfaces/http/controllers/DeleteVacancyController.js";
import { GetVacancyUseCase } from "../modules/vacancy/application/use-cases/GetVacancyUseCase.js";
import { GetVacancyController } from "../modules/vacancy/interfaces/http/controllers/GetVacancyController.js";
import { NominatimGeoCodingService } from "../shared/infrastructure/services/NominatimGeoCodingService.js";

export const makeDependencies = () => {
  const geocodingService = new NominatimGeoCodingService();
  const userRepository = new PrismaUserRepository();
  const passwordHasher = new BcryptPasswordHasher();
  const tokenService = new JwtTokenService();
  const authMiddleware = createAuthMiddleware(tokenService);

  const createUserUseCase = new CreateUserUseCase(userRepository, passwordHasher);
  
  const tattooArtistRepository = new PrismaTattooArtistRepository();
  const registerTattooArtistUseCase = new RegisterTattooArtistUseCase(createUserUseCase, tattooArtistRepository);
  const registerTattooArtistController = new RegisterTattooArtistController(registerTattooArtistUseCase)
  const listTattooArtistsUseCase = new ListTattooArtistsUseCase(tattooArtistRepository)
  const listTattooArtistsController = new ListTattooArtistsController(listTattooArtistsUseCase)
  const getTattooArtistsUseCase = new GetTattooArtistUseCase(tattooArtistRepository)
  const getTattooArtistController = new GetTattooArtistController(getTattooArtistsUseCase)
  const updateTattooArtistUseCase = new UpdateTattooArtistUseCase(tattooArtistRepository);
  const updateTattooArtistController = new UpdateTattooArtistController(updateTattooArtistUseCase);
  const deleteTattooArtistUseCase = new DeleteTattooArtistUseCase(tattooArtistRepository);
  const deleteTattooArtistController = new DeleteTattooArtistController(deleteTattooArtistUseCase);
  const addTattooArtistUseCase = new AddTattooArtistUseCase(userRepository, tattooArtistRepository);
  const addTattooArtistController = new AddTattooArtistController(addTattooArtistUseCase);

  const tattooStudioRepository = new PrismaTattooStudioRepository();
  const registerTattooStudioUseCase = new RegisterTattooStudioUseCase(createUserUseCase, tattooStudioRepository, geocodingService);
  const registerTattooStudioController = new RegisterTattooStudioController(registerTattooStudioUseCase)
  const listTattooStudioUseCase = new ListTattooStudioUseCase(tattooStudioRepository)
  const listTattooStudioController = new ListTattooStudioController(listTattooStudioUseCase)
  const getTattooStudioUseCase = new GetTattooStudioUseCase(tattooStudioRepository)
  const getTattooStudioController = new GetTattooStudioController(getTattooStudioUseCase)
  const updateTattooStudioUseCase = new UpdateTattooStudioUseCase(tattooStudioRepository, geocodingService);
  const updateTattooStudioController = new UpdateTattooStudioController(updateTattooStudioUseCase);
  const deleteTattooStudioUseCase = new DeleteTattooStudioUseCase(tattooStudioRepository);
  const deleteTattooStudioController = new DeleteTattooStudioController(deleteTattooStudioUseCase);
  const addTattooStudioUseCase = new AddTattooStudioUseCase(userRepository, tattooStudioRepository, geocodingService);
  const addTattooStudioController = new AddTattooStudioController(addTattooStudioUseCase);
  const updateTattooStudioInformationUseCase = new UpdateTattooStudioInformationUseCase(tattooStudioRepository);
  const updateTattooStudioInformationController = new UpdateTattooStudioInformationController(updateTattooStudioInformationUseCase);

  const loginUseCase = new LoginUseCase(userRepository, tattooArtistRepository, tattooStudioRepository, passwordHasher, tokenService);
  const loginController = new LoginController(loginUseCase);

  const vacancyRepository = new PrismaVacancyRepository();
  const createVacancyUseCase = new CreateVacanciesUseCase(tattooStudioRepository, vacancyRepository);
  const createVacanciesController = new CreateVacanciesController(createVacancyUseCase);
  const updateVacancyUseCase = new UpdateVacancyUseCase(tattooStudioRepository, vacancyRepository);
  const updateVacancyController = new UpdateVacancyController(updateVacancyUseCase);
  const getVacancyUseCase = new GetVacancyUseCase(vacancyRepository);
  const getVacancyController = new GetVacancyController(getVacancyUseCase);
  const listVacancyUseCase = new ListVacancyUseCase(vacancyRepository);
  const listVacancyController = new ListVacancyController(listVacancyUseCase);
  const listStudiosOnMapUseCase = new ListStudiosOnMapUseCase(listVacancyUseCase);
  const listStudiosOnMapController = new ListStudiosOnMapController(listStudiosOnMapUseCase);
  const listVacancyByDateRangeAndTattooStudioUseCase = new ListVacancyByDateRangeAndTattooStudioUseCase(vacancyRepository);
  const listVacancyByDateRangeAndTattooStudioController = new ListVacancyByDateRangeAndTattooStudioController(listVacancyByDateRangeAndTattooStudioUseCase);
  const listVacancyByTattooStudioUseCase = new ListVacancyByTattooStudioUseCase(vacancyRepository);
  const listVacancyByTattooStudioController = new ListVacancyByTattooStudioController(listVacancyByTattooStudioUseCase);
  const deleteVacancyUseCase = new DeleteVacancyUseCase(vacancyRepository);
  const deleteVacancyController = new DeleteVacancyController(deleteVacancyUseCase);

  return {
    authMiddleware,
    registerTattooArtistController,
    listTattooArtistsController,
    getTattooArtistController,
    registerTattooStudioController,
    listTattooStudioController,
    getTattooStudioController,
    loginController,
    updateTattooStudioController,
    updateTattooArtistController,
    deleteTattooStudioController,
    deleteTattooArtistController,
    addTattooArtistController,
    addTattooStudioController,
    updateTattooStudioInformationController,
    createVacanciesController,
    updateVacancyController,
    listVacancyByDateRangeAndTattooStudioController,
    listVacancyByTattooStudioController,
    listVacancyController,
    listStudiosOnMapController,
    deleteVacancyController,
    getVacancyController,
  };
};
