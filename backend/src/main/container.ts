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
import { UpdateOpeningHoursUseCase } from "../modules/tattoo-studio/application/use-cases/UpdateOpeningHoursUseCase.js";
import { UpdateOpeningHoursController } from "../modules/tattoo-studio/interfaces/http/controllers/UpdateOpeningHoursController.js";
import { SearchTattooStudiosUseCase } from "../modules/tattoo-studio/application/use-cases/SearchTattooStudiosUseCase.js";
import { SearchTattooStudiosController } from "../modules/tattoo-studio/interfaces/http/controllers/SearchTattooStudiosController.js";
import { PrismaBookingRepository } from "../modules/booking/infrastructure/repositories/PrismaBookingRepository.js";
import { GetStudioAvailabilityUseCase } from "../modules/booking/application/use-cases/GetStudioAvailabilityUseCase.js";
import { GetStudioAvailabilityController } from "../modules/booking/interfaces/http/controllers/GetStudioAvailabilityController.js";
import { CreateBookingUseCase } from "../modules/booking/application/use-cases/CreateBookingUseCase.js";
import { CreateBookingController } from "../modules/booking/interfaces/http/controllers/CreateBookingController.js";
import { ListBookingsUseCase } from "../modules/booking/application/use-cases/ListBookingsUseCase.js";
import { ListBookingsController } from "../modules/booking/interfaces/http/controllers/ListBookingsController.js";
import { UpdateBookingStatusUseCase } from "../modules/booking/application/use-cases/UpdateBookingStatusUseCase.js";
import { UpdateBookingStatusController } from "../modules/booking/interfaces/http/controllers/UpdateBookingStatusController.js";
import { PrismaStudioEnvironmentRepository } from "../modules/tattoo-studio/infrastructure/repositories/PrismaStudioEnvironmentRepository.js";
import { ListStudioEnvironmentsUseCase } from "../modules/tattoo-studio/application/use-cases/ListStudioEnvironmentsUseCase.js";
import { ListStudioEnvironmentsController } from "../modules/tattoo-studio/interfaces/http/controllers/ListStudioEnvironmentsController.js";
import { CreateStudioEnvironmentUseCase } from "../modules/tattoo-studio/application/use-cases/CreateStudioEnvironmentUseCase.js";
import { CreateStudioEnvironmentController } from "../modules/tattoo-studio/interfaces/http/controllers/CreateStudioEnvironmentController.js";
import { AddStudioPhotosUseCase } from "../modules/tattoo-studio/application/use-cases/AddStudioPhotosUseCase.js";
import { AddStudioPhotosController } from "../modules/tattoo-studio/interfaces/http/controllers/AddStudioPhotosController.js";
import { DeleteStudioEnvironmentUseCase } from "../modules/tattoo-studio/application/use-cases/DeleteStudioEnvironmentUseCase.js";
import { DeleteStudioEnvironmentController } from "../modules/tattoo-studio/interfaces/http/controllers/DeleteStudioEnvironmentController.js";
import { DeleteStudioPhotoUseCase } from "../modules/tattoo-studio/application/use-cases/DeleteStudioPhotoUseCase.js";
import { DeleteStudioPhotoController } from "../modules/tattoo-studio/interfaces/http/controllers/DeleteStudioPhotoController.js";
import { GetStudioPhotoUseCase } from "../modules/tattoo-studio/application/use-cases/GetStudioPhotoUseCase.js";
import { PrismaNotificationRepository } from "../modules/notification/infrastructure/repositories/PrismaNotificationRepository.js";
import { InMemoryEventBus } from "../shared/infrastructure/events/InMemoryEventBus.js";
import { NotificationCreator } from "../modules/notification/application/NotificationCreator.js";
import { BookingNotificationSubscriber } from "../modules/notification/application/BookingNotificationSubscriber.js";
import { RealtimeNotificationSubscriber } from "../modules/notification/application/RealtimeNotificationSubscriber.js";
import { ReviewRequestScheduler } from "../modules/notification/application/ReviewRequestScheduler.js";
import { WebSocketRealtimeGateway } from "../modules/notification/infrastructure/realtime/WebSocketRealtimeGateway.js";
import { ListNotificationsUseCase } from "../modules/notification/application/use-cases/ListNotificationsUseCase.js";
import { ListNotificationsController } from "../modules/notification/interfaces/http/controllers/ListNotificationsController.js";
import { MarkNotificationAsReadUseCase } from "../modules/notification/application/use-cases/MarkNotificationAsReadUseCase.js";
import { MarkNotificationAsReadController } from "../modules/notification/interfaces/http/controllers/MarkNotificationAsReadController.js";
import { MarkAllNotificationsAsReadUseCase } from "../modules/notification/application/use-cases/MarkAllNotificationsAsReadUseCase.js";
import { MarkAllNotificationsAsReadController } from "../modules/notification/interfaces/http/controllers/MarkAllNotificationsAsReadController.js";
import { PrismaBookingReviewRepository } from "../modules/booking/infrastructure/repositories/PrismaBookingReviewRepository.js";
import { PdfKitContractGenerator } from "../modules/booking/infrastructure/services/PdfKitContractGenerator.js";
import { GetBookingUseCase } from "../modules/booking/application/use-cases/GetBookingUseCase.js";
import { GetBookingController } from "../modules/booking/interfaces/http/controllers/GetBookingController.js";
import { CreateBookingReviewUseCase } from "../modules/booking/application/use-cases/CreateBookingReviewUseCase.js";
import { CreateBookingReviewController } from "../modules/booking/interfaces/http/controllers/CreateBookingReviewController.js";
import { GetBookingContractUseCase } from "../modules/booking/application/use-cases/GetBookingContractUseCase.js";
import { GetBookingContractController } from "../modules/booking/interfaces/http/controllers/GetBookingContractController.js";
import { PrismaIdentityRepository } from "../modules/identity/infrastructure/repositories/PrismaIdentityRepository.js";
import { PrismaIdentityChallengeRepository } from "../modules/identity/infrastructure/repositories/PrismaIdentityChallengeRepository.js";
import { PrismaIdentityAttemptRepository } from "../modules/identity/infrastructure/repositories/PrismaIdentityAttemptRepository.js";
import { HumanFaceAnalyzer } from "../modules/identity/infrastructure/face/HumanFaceAnalyzer.js";
import { MockGovernmentRegistry } from "../modules/identity/infrastructure/services/MockGovernmentRegistry.js";
import { loadIdentityThresholds } from "../modules/identity/application/identityConfig.js";
import { IdentityGate } from "../modules/identity/application/IdentityGate.js";
import { GetIdentityStatusUseCase } from "../modules/identity/application/use-cases/GetIdentityStatusUseCase.js";
import { CreateIdentityChallengeUseCase } from "../modules/identity/application/use-cases/CreateIdentityChallengeUseCase.js";
import { VerifyIdentityUseCase } from "../modules/identity/application/use-cases/VerifyIdentityUseCase.js";
import { GetIdentityStatusController } from "../modules/identity/interfaces/http/controllers/GetIdentityStatusController.js";
import { CreateIdentityChallengeController } from "../modules/identity/interfaces/http/controllers/CreateIdentityChallengeController.js";
import { VerifyIdentityController } from "../modules/identity/interfaces/http/controllers/VerifyIdentityController.js";
import { GetStudioPhotoController } from "../modules/tattoo-studio/interfaces/http/controllers/GetStudioPhotoController.js";
import { PrismaTattooArtistProfileRepository } from "../modules/tattoo-artist/infrastructure/repositories/PrismaTattooArtistProfileRepository.js";
import { GetTattooArtistProfileUseCase } from "../modules/tattoo-artist/application/use-cases/GetTattooArtistProfileUseCase.js";
import { GetTattooArtistProfileController } from "../modules/tattoo-artist/interfaces/http/controllers/GetTattooArtistProfileController.js";
import { UpdateTattooArtistBiographyUseCase } from "../modules/tattoo-artist/application/use-cases/UpdateTattooArtistBiographyUseCase.js";
import { UpdateTattooArtistBiographyController } from "../modules/tattoo-artist/interfaces/http/controllers/UpdateTattooArtistBiographyController.js";
import { SetTattooArtistProfilePhotoUseCase } from "../modules/tattoo-artist/application/use-cases/SetTattooArtistProfilePhotoUseCase.js";
import { SetTattooArtistProfilePhotoController } from "../modules/tattoo-artist/interfaces/http/controllers/SetTattooArtistProfilePhotoController.js";
import { DeleteTattooArtistProfilePhotoUseCase } from "../modules/tattoo-artist/application/use-cases/DeleteTattooArtistProfilePhotoUseCase.js";
import { DeleteTattooArtistProfilePhotoController } from "../modules/tattoo-artist/interfaces/http/controllers/DeleteTattooArtistProfilePhotoController.js";
import { GetTattooArtistProfilePhotoUseCase } from "../modules/tattoo-artist/application/use-cases/GetTattooArtistProfilePhotoUseCase.js";
import { GetTattooArtistProfilePhotoController } from "../modules/tattoo-artist/interfaces/http/controllers/GetTattooArtistProfilePhotoController.js";
import { GetTattooArtistPortfolioUseCase } from "../modules/tattoo-artist/application/use-cases/GetTattooArtistPortfolioUseCase.js";
import { GetTattooArtistPortfolioController } from "../modules/tattoo-artist/interfaces/http/controllers/GetTattooArtistPortfolioController.js";
import { UpdateTattooArtistPortfolioDescriptionUseCase } from "../modules/tattoo-artist/application/use-cases/UpdateTattooArtistPortfolioDescriptionUseCase.js";
import { UpdateTattooArtistPortfolioDescriptionController } from "../modules/tattoo-artist/interfaces/http/controllers/UpdateTattooArtistPortfolioDescriptionController.js";
import { AddPortfolioPhotosUseCase } from "../modules/tattoo-artist/application/use-cases/AddPortfolioPhotosUseCase.js";
import { AddPortfolioPhotosController } from "../modules/tattoo-artist/interfaces/http/controllers/AddPortfolioPhotosController.js";
import { DeletePortfolioPhotoUseCase } from "../modules/tattoo-artist/application/use-cases/DeletePortfolioPhotoUseCase.js";
import { DeletePortfolioPhotoController } from "../modules/tattoo-artist/interfaces/http/controllers/DeletePortfolioPhotoController.js";
import { GetPortfolioPhotoUseCase } from "../modules/tattoo-artist/application/use-cases/GetPortfolioPhotoUseCase.js";
import { GetPortfolioPhotoController } from "../modules/tattoo-artist/interfaces/http/controllers/GetPortfolioPhotoController.js";
import { PrismaFavoriteStudioRepository } from "../modules/favorite/infrastructure/repositories/PrismaFavoriteStudioRepository.js";
import { SetFavoriteStudioUseCase } from "../modules/favorite/application/use-cases/SetFavoriteStudioUseCase.js";
import { SetFavoriteStudioController } from "../modules/favorite/interfaces/http/controllers/SetFavoriteStudioController.js";
import { ListFavoriteStudiosUseCase } from "../modules/favorite/application/use-cases/ListFavoriteStudiosUseCase.js";
import { ListFavoriteStudiosController } from "../modules/favorite/interfaces/http/controllers/ListFavoriteStudiosController.js";
import { ListReceivedReviewsUseCase } from "../modules/booking/application/use-cases/ListReceivedReviewsUseCase.js";
import { ListReceivedReviewsController } from "../modules/booking/interfaces/http/controllers/ListReceivedReviewsController.js";
import { PrismaChatMessageRepository } from "../modules/chat/infrastructure/repositories/PrismaChatMessageRepository.js";
import { ChatNotificationSubscriber } from "../modules/chat/application/ChatNotificationSubscriber.js";
import { ChatRealtimeSubscriber } from "../modules/chat/application/ChatRealtimeSubscriber.js";
import { SendChatMessageUseCase } from "../modules/chat/application/use-cases/SendChatMessageUseCase.js";
import { ListChatMessagesUseCase } from "../modules/chat/application/use-cases/ListChatMessagesUseCase.js";
import { MarkChatAsReadUseCase } from "../modules/chat/application/use-cases/MarkChatAsReadUseCase.js";
import { ListChatsUseCase } from "../modules/chat/application/use-cases/ListChatsUseCase.js";
import { SendChatMessageController } from "../modules/chat/interfaces/http/controllers/SendChatMessageController.js";
import { ListChatMessagesController } from "../modules/chat/interfaces/http/controllers/ListChatMessagesController.js";
import { MarkChatAsReadController } from "../modules/chat/interfaces/http/controllers/MarkChatAsReadController.js";
import { ListChatsController } from "../modules/chat/interfaces/http/controllers/ListChatsController.js";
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
  const identityRepository = new PrismaIdentityRepository();
  const getTattooStudioUseCase = new GetTattooStudioUseCase(tattooStudioRepository, identityRepository)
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

  const bookingRepository = new PrismaBookingRepository();
  const updateOpeningHoursUseCase = new UpdateOpeningHoursUseCase(tattooStudioRepository);
  const updateOpeningHoursController = new UpdateOpeningHoursController(updateOpeningHoursUseCase);
  const studioEnvironmentRepository = new PrismaStudioEnvironmentRepository();
  const favoriteStudioRepository = new PrismaFavoriteStudioRepository();
  const bookingReviewRepository = new PrismaBookingReviewRepository();
  const searchTattooStudiosUseCase = new SearchTattooStudiosUseCase(tattooStudioRepository, bookingRepository, studioEnvironmentRepository, tattooArtistRepository, favoriteStudioRepository, bookingReviewRepository);
  const searchTattooStudiosController = new SearchTattooStudiosController(searchTattooStudiosUseCase);
  const getStudioAvailabilityUseCase = new GetStudioAvailabilityUseCase(tattooStudioRepository, bookingRepository);
  const getStudioAvailabilityController = new GetStudioAvailabilityController(getStudioAvailabilityUseCase);
  const notificationRepository = new PrismaNotificationRepository();
  const eventBus = new InMemoryEventBus();
  const notificationCreator = new NotificationCreator(notificationRepository, eventBus);
  new BookingNotificationSubscriber(notificationCreator, tattooStudioRepository, tattooArtistRepository).register(eventBus);
  const realtimeGateway = new WebSocketRealtimeGateway(tokenService);
  new RealtimeNotificationSubscriber(realtimeGateway).register(eventBus);
  const reviewRequestScheduler = new ReviewRequestScheduler(
    bookingRepository,
    tattooArtistRepository,
    tattooStudioRepository,
    notificationCreator,
    Number(process.env.REVIEW_REQUEST_INTERVAL_MS ?? 300000),
  );
  const identityChallengeRepository = new PrismaIdentityChallengeRepository();
  const identityAttemptRepository = new PrismaIdentityAttemptRepository();
  const identityThresholds = loadIdentityThresholds();
  const faceAnalyzer = new HumanFaceAnalyzer();
  const governmentRegistry = new MockGovernmentRegistry(faceAnalyzer);
  const identityGate = new IdentityGate(identityRepository);
  const getIdentityStatusUseCase = new GetIdentityStatusUseCase(identityRepository, identityAttemptRepository, identityThresholds);
  const getIdentityStatusController = new GetIdentityStatusController(getIdentityStatusUseCase);
  const createIdentityChallengeUseCase = new CreateIdentityChallengeUseCase(identityRepository, identityChallengeRepository, identityAttemptRepository, identityThresholds);
  const createIdentityChallengeController = new CreateIdentityChallengeController(createIdentityChallengeUseCase);
  const verifyIdentityUseCase = new VerifyIdentityUseCase(identityRepository, identityChallengeRepository, identityAttemptRepository, governmentRegistry, faceAnalyzer, identityThresholds);
  const verifyIdentityController = new VerifyIdentityController(verifyIdentityUseCase);
  const createBookingUseCase = new CreateBookingUseCase(tattooStudioRepository, tattooArtistRepository, bookingRepository, eventBus, identityGate);
  const createBookingController = new CreateBookingController(createBookingUseCase);
  const listBookingsUseCase = new ListBookingsUseCase(tattooStudioRepository, tattooArtistRepository, bookingRepository);
  const listBookingsController = new ListBookingsController(listBookingsUseCase);
  const updateBookingStatusUseCase = new UpdateBookingStatusUseCase(tattooStudioRepository, tattooArtistRepository, bookingRepository, eventBus, identityGate);
  const updateBookingStatusController = new UpdateBookingStatusController(updateBookingStatusUseCase);
  const setFavoriteStudioUseCase = new SetFavoriteStudioUseCase(tattooArtistRepository, tattooStudioRepository, favoriteStudioRepository);
  const setFavoriteStudioController = new SetFavoriteStudioController(setFavoriteStudioUseCase);
  const listFavoriteStudiosUseCase = new ListFavoriteStudiosUseCase(tattooArtistRepository, favoriteStudioRepository, searchTattooStudiosUseCase);
  const listFavoriteStudiosController = new ListFavoriteStudiosController(listFavoriteStudiosUseCase);

  const listStudioEnvironmentsUseCase = new ListStudioEnvironmentsUseCase(tattooStudioRepository, studioEnvironmentRepository);
  const listStudioEnvironmentsController = new ListStudioEnvironmentsController(listStudioEnvironmentsUseCase);
  const createStudioEnvironmentUseCase = new CreateStudioEnvironmentUseCase(tattooStudioRepository, studioEnvironmentRepository);
  const createStudioEnvironmentController = new CreateStudioEnvironmentController(createStudioEnvironmentUseCase);
  const addStudioPhotosUseCase = new AddStudioPhotosUseCase(tattooStudioRepository, studioEnvironmentRepository);
  const addStudioPhotosController = new AddStudioPhotosController(addStudioPhotosUseCase);
  const deleteStudioEnvironmentUseCase = new DeleteStudioEnvironmentUseCase(tattooStudioRepository, studioEnvironmentRepository);
  const deleteStudioEnvironmentController = new DeleteStudioEnvironmentController(deleteStudioEnvironmentUseCase);
  const deleteStudioPhotoUseCase = new DeleteStudioPhotoUseCase(tattooStudioRepository, studioEnvironmentRepository);
  const deleteStudioPhotoController = new DeleteStudioPhotoController(deleteStudioPhotoUseCase);
  const getStudioPhotoUseCase = new GetStudioPhotoUseCase(studioEnvironmentRepository);
  const getStudioPhotoController = new GetStudioPhotoController(getStudioPhotoUseCase);

  const chatMessageRepository = new PrismaChatMessageRepository();
  new ChatNotificationSubscriber(notificationCreator, tattooArtistRepository, tattooStudioRepository).register(eventBus);
  new ChatRealtimeSubscriber(realtimeGateway, tattooArtistRepository, tattooStudioRepository).register(eventBus);
  const sendChatMessageUseCase = new SendChatMessageUseCase(bookingRepository, tattooArtistRepository, tattooStudioRepository, chatMessageRepository, eventBus);
  const sendChatMessageController = new SendChatMessageController(sendChatMessageUseCase);
  const listChatMessagesUseCase = new ListChatMessagesUseCase(bookingRepository, tattooArtistRepository, tattooStudioRepository, chatMessageRepository);
  const listChatMessagesController = new ListChatMessagesController(listChatMessagesUseCase);
  const markChatAsReadUseCase = new MarkChatAsReadUseCase(bookingRepository, tattooArtistRepository, tattooStudioRepository, chatMessageRepository, notificationRepository);
  const markChatAsReadController = new MarkChatAsReadController(markChatAsReadUseCase);
  const listChatsUseCase = new ListChatsUseCase(bookingRepository, tattooArtistRepository, tattooStudioRepository, chatMessageRepository);
  const listChatsController = new ListChatsController(listChatsUseCase);

  const listNotificationsUseCase = new ListNotificationsUseCase(notificationRepository, bookingRepository, bookingReviewRepository, chatMessageRepository);
  const listNotificationsController = new ListNotificationsController(listNotificationsUseCase);
  const markNotificationAsReadUseCase = new MarkNotificationAsReadUseCase(notificationRepository);
  const markNotificationAsReadController = new MarkNotificationAsReadController(markNotificationAsReadUseCase);
  const markAllNotificationsAsReadUseCase = new MarkAllNotificationsAsReadUseCase(notificationRepository);
  const markAllNotificationsAsReadController = new MarkAllNotificationsAsReadController(markAllNotificationsAsReadUseCase);
  const getBookingUseCase = new GetBookingUseCase(bookingRepository, bookingReviewRepository, tattooArtistRepository, tattooStudioRepository);
  const getBookingController = new GetBookingController(getBookingUseCase);
  const createBookingReviewUseCase = new CreateBookingReviewUseCase(bookingRepository, bookingReviewRepository, notificationRepository, tattooArtistRepository, tattooStudioRepository);
  const createBookingReviewController = new CreateBookingReviewController(createBookingReviewUseCase);
  const listReceivedReviewsUseCase = new ListReceivedReviewsUseCase(tattooArtistRepository, tattooStudioRepository, bookingReviewRepository);
  const listReceivedReviewsController = new ListReceivedReviewsController(listReceivedReviewsUseCase);
  const contractGenerator = new PdfKitContractGenerator();
  const getBookingContractUseCase = new GetBookingContractUseCase(bookingRepository, tattooArtistRepository, tattooStudioRepository, contractGenerator);
  const getBookingContractController = new GetBookingContractController(getBookingContractUseCase);

  const tattooArtistProfileRepository = new PrismaTattooArtistProfileRepository();
  const getTattooArtistProfileUseCase = new GetTattooArtistProfileUseCase(tattooArtistRepository, tattooArtistProfileRepository);
  const getTattooArtistProfileController = new GetTattooArtistProfileController(getTattooArtistProfileUseCase);
  const updateTattooArtistBiographyUseCase = new UpdateTattooArtistBiographyUseCase(tattooArtistRepository, tattooArtistProfileRepository);
  const updateTattooArtistBiographyController = new UpdateTattooArtistBiographyController(updateTattooArtistBiographyUseCase);
  const setTattooArtistProfilePhotoUseCase = new SetTattooArtistProfilePhotoUseCase(tattooArtistRepository, tattooArtistProfileRepository);
  const setTattooArtistProfilePhotoController = new SetTattooArtistProfilePhotoController(setTattooArtistProfilePhotoUseCase);
  const deleteTattooArtistProfilePhotoUseCase = new DeleteTattooArtistProfilePhotoUseCase(tattooArtistRepository, tattooArtistProfileRepository);
  const deleteTattooArtistProfilePhotoController = new DeleteTattooArtistProfilePhotoController(deleteTattooArtistProfilePhotoUseCase);
  const getTattooArtistProfilePhotoUseCase = new GetTattooArtistProfilePhotoUseCase(tattooArtistProfileRepository);
  const getTattooArtistProfilePhotoController = new GetTattooArtistProfilePhotoController(getTattooArtistProfilePhotoUseCase);
  const getTattooArtistPortfolioUseCase = new GetTattooArtistPortfolioUseCase(tattooArtistRepository, tattooArtistProfileRepository);
  const getTattooArtistPortfolioController = new GetTattooArtistPortfolioController(getTattooArtistPortfolioUseCase);
  const updateTattooArtistPortfolioDescriptionUseCase = new UpdateTattooArtistPortfolioDescriptionUseCase(tattooArtistRepository, tattooArtistProfileRepository);
  const updateTattooArtistPortfolioDescriptionController = new UpdateTattooArtistPortfolioDescriptionController(updateTattooArtistPortfolioDescriptionUseCase);
  const addPortfolioPhotosUseCase = new AddPortfolioPhotosUseCase(tattooArtistRepository, tattooArtistProfileRepository);
  const addPortfolioPhotosController = new AddPortfolioPhotosController(addPortfolioPhotosUseCase);
  const deletePortfolioPhotoUseCase = new DeletePortfolioPhotoUseCase(tattooArtistRepository, tattooArtistProfileRepository);
  const deletePortfolioPhotoController = new DeletePortfolioPhotoController(deletePortfolioPhotoUseCase);
  const getPortfolioPhotoUseCase = new GetPortfolioPhotoUseCase(tattooArtistProfileRepository);
  const getPortfolioPhotoController = new GetPortfolioPhotoController(getPortfolioPhotoUseCase);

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
    updateOpeningHoursController,
    searchTattooStudiosController,
    getStudioAvailabilityController,
    createBookingController,
    listBookingsController,
    updateBookingStatusController,
    setFavoriteStudioController,
    listFavoriteStudiosController,
    listStudioEnvironmentsController,
    createStudioEnvironmentController,
    addStudioPhotosController,
    deleteStudioEnvironmentController,
    deleteStudioPhotoController,
    getStudioPhotoController,
    getTattooArtistProfileController,
    updateTattooArtistBiographyController,
    setTattooArtistProfilePhotoController,
    deleteTattooArtistProfilePhotoController,
    getTattooArtistProfilePhotoController,
    getTattooArtistPortfolioController,
    updateTattooArtistPortfolioDescriptionController,
    addPortfolioPhotosController,
    deletePortfolioPhotoController,
    getPortfolioPhotoController,
    listNotificationsController,
    realtimeGateway,
    reviewRequestScheduler,
    markNotificationAsReadController,
    markAllNotificationsAsReadController,
    getBookingController,
    createBookingReviewController,
    listReceivedReviewsController,
    getBookingContractController,
    getIdentityStatusController,
    createIdentityChallengeController,
    verifyIdentityController,
    faceAnalyzer,
    sendChatMessageController,
    listChatMessagesController,
    markChatAsReadController,
    listChatsController,
  };
};
