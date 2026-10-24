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

  router.post("/tattoo-studio/register", asyncHandler(dependencies.registerTattooStudioController.handle));
  router.get("/tattoo-studio/list", authMiddleware, asyncHandler(dependencies.listTattooStudioController.handle));
  router.get("/tattoo-studio/search", authMiddleware, asyncHandler(dependencies.searchTattooStudiosController.handle));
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
  router.patch("/bookings/:id/:action", authMiddleware, asyncHandler(dependencies.updateBookingStatusController.handle));

  return router;
};
