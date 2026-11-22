import { Router } from "express";
import { asyncHandler } from "../shared/http/asyncHandler.js";
import type { makeDependencies } from "./container.js";

type AppDependencies = ReturnType<typeof makeDependencies>;

export const createRoutes = (dependencies: AppDependencies): Router => {
  const { authMiddleware } = dependencies;
  const router = Router();

  router.get("/health", (_request, response) => {
    return response.status(200).json({ status: "ok" });
  });

  router.post("/tattoo-artist/register", asyncHandler(dependencies.registerTattooArtistController.handle));
  router.get("/tattoo-artist/list", authMiddleware, asyncHandler(dependencies.listTattooArtistsController.handle));
  router.get("/tattoo-artist/:id", authMiddleware, asyncHandler(dependencies.getTattooArtistController.handle));
  router.put("/tattoo-artist/:id", authMiddleware, asyncHandler(dependencies.updateTattooArtistController.handle));
  router.delete("/tattoo-artist/:id", authMiddleware, asyncHandler(dependencies.deleteTattooArtistController.handle));
  router.put("/users/:userId/tattoo-artist", authMiddleware, asyncHandler(dependencies.addTattooArtistController.handle));

  router.get("/tattoo-artist/:id/profile", authMiddleware, asyncHandler(dependencies.getTattooArtistProfileController.handle));
  router.get("/tattoo-artist/:id/reviews", authMiddleware, asyncHandler(dependencies.listReceivedReviewsController.handleFor("tattoo-artist")));
  router.put("/tattoo-artist/:id/biography", authMiddleware, asyncHandler(dependencies.updateTattooArtistBiographyController.handle));
  router.get("/tattoo-artist/:id/profile-photo", asyncHandler(dependencies.getTattooArtistProfilePhotoController.handle));
  router.put("/tattoo-artist/:id/profile-photo", authMiddleware, asyncHandler(dependencies.setTattooArtistProfilePhotoController.handle));
  router.delete("/tattoo-artist/:id/profile-photo", authMiddleware, asyncHandler(dependencies.deleteTattooArtistProfilePhotoController.handle));
  router.get("/tattoo-artist/:id/portfolio", authMiddleware, asyncHandler(dependencies.getTattooArtistPortfolioController.handle));
  router.put("/tattoo-artist/:id/portfolio", authMiddleware, asyncHandler(dependencies.updateTattooArtistPortfolioDescriptionController.handle));
  router.post("/tattoo-artist/:id/portfolio/photos", authMiddleware, asyncHandler(dependencies.addPortfolioPhotosController.handle));
  router.get("/portfolio-photos/:id", asyncHandler(dependencies.getPortfolioPhotoController.handle));
  router.delete("/portfolio-photos/:id", authMiddleware, asyncHandler(dependencies.deletePortfolioPhotoController.handle));

  router.post("/tattoo-studio/register", asyncHandler(dependencies.registerTattooStudioController.handle));
  router.get("/tattoo-studio/list", authMiddleware, asyncHandler(dependencies.listTattooStudioController.handle));
  router.get("/tattoo-studio/search", authMiddleware, asyncHandler(dependencies.searchTattooStudiosController.handle));
  router.get("/tattoo-studio/:id/reviews", authMiddleware, asyncHandler(dependencies.listReceivedReviewsController.handleFor("tattoo-studio")));
  router.get("/tattoo-studio/:id/availability", authMiddleware, asyncHandler(dependencies.getStudioAvailabilityController.handle));
  router.put("/tattoo-studio/:id/opening-hours", authMiddleware, asyncHandler(dependencies.updateOpeningHoursController.handle));
  router.get("/tattoo-studio/:id/environments", authMiddleware, asyncHandler(dependencies.listStudioEnvironmentsController.handle));
  router.post("/tattoo-studio/:id/environments", authMiddleware, asyncHandler(dependencies.createStudioEnvironmentController.handle));
  router.get("/tattoo-studio/:id", authMiddleware, asyncHandler(dependencies.getTattooStudioController.handle));
  router.put("/tattoo-studio/:id", authMiddleware, asyncHandler(dependencies.updateTattooStudioController.handle));
  router.put("/tattoo-studio/additional-information/:id", authMiddleware, asyncHandler(dependencies.updateTattooStudioInformationController.handle));
  router.delete("/tattoo-studio/:id", authMiddleware, asyncHandler(dependencies.deleteTattooStudioController.handle));
  router.put("/users/:userId/tattoo-studio", authMiddleware, asyncHandler(dependencies.addTattooStudioController.handle));

  router.post("/login", asyncHandler(dependencies.loginController.handle));

  router.get("/favorites", authMiddleware, asyncHandler(dependencies.listFavoriteStudiosController.handle));
  router.put("/favorites/:tattooStudioId", authMiddleware, asyncHandler(dependencies.setFavoriteStudioController.handleFor(true)));
  router.delete("/favorites/:tattooStudioId", authMiddleware, asyncHandler(dependencies.setFavoriteStudioController.handleFor(false)));

  router.post("/environments/:id/photos", authMiddleware, asyncHandler(dependencies.addStudioPhotosController.handle));
  router.delete("/environments/:id", authMiddleware, asyncHandler(dependencies.deleteStudioEnvironmentController.handle));
  router.get("/photos/:id", asyncHandler(dependencies.getStudioPhotoController.handle));
  router.delete("/photos/:id", authMiddleware, asyncHandler(dependencies.deleteStudioPhotoController.handle));

  router.post("/bookings", authMiddleware, asyncHandler(dependencies.createBookingController.handle));
  router.get("/bookings/tattoo-artist", authMiddleware, asyncHandler(dependencies.listBookingsController.handleFor("tattoo-artist")));
  router.get("/bookings/tattoo-studio", authMiddleware, asyncHandler(dependencies.listBookingsController.handleFor("tattoo-studio")));
  router.get("/bookings/:id", authMiddleware, asyncHandler(dependencies.getBookingController.handle));
  router.get("/bookings/:id/contract", authMiddleware, asyncHandler(dependencies.getBookingContractController.handle));
  router.post("/bookings/:id/review", authMiddleware, asyncHandler(dependencies.createBookingReviewController.handle));
  router.patch("/bookings/:id/:action", authMiddleware, asyncHandler(dependencies.updateBookingStatusController.handle));

  router.get("/chats", authMiddleware, asyncHandler(dependencies.listChatsController.handle));
  router.get("/bookings/:id/messages", authMiddleware, asyncHandler(dependencies.listChatMessagesController.handle));
  router.post("/bookings/:id/messages", authMiddleware, asyncHandler(dependencies.sendChatMessageController.handle));
  router.post("/bookings/:id/messages/read", authMiddleware, asyncHandler(dependencies.markChatAsReadController.handle));
  router.get("/notifications", authMiddleware, asyncHandler(dependencies.listNotificationsController.handle));
  router.patch("/notifications/read-all", authMiddleware, asyncHandler(dependencies.markAllNotificationsAsReadController.handle));
  router.patch("/notifications/:id/read", authMiddleware, asyncHandler(dependencies.markNotificationAsReadController.handle));

  router.get("/identity", authMiddleware, asyncHandler(dependencies.getIdentityStatusController.handle));
  router.post("/identity/challenges", authMiddleware, asyncHandler(dependencies.createIdentityChallengeController.handle));
  router.post("/identity/verify", authMiddleware, asyncHandler(dependencies.verifyIdentityController.handle));

  return router;
};
