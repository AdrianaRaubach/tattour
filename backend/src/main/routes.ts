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
  router.get("/tattoo-studio/:id", authMiddleware, asyncHandler(dependencies.getTattooStudioController.handle));
  router.put("/tattoo-studio/:id", authMiddleware, asyncHandler(dependencies.updateTattooStudioController.handle));
  router.put("/tattoo-studio/additional-information/:id", authMiddleware, asyncHandler(dependencies.updateTattooStudioInformationController.handle));
  router.delete("/tattoo-studio/:id", authMiddleware, asyncHandler(dependencies.deleteTattooStudioController.handle));
  router.put("/users/:userId/tattoo-studio", authMiddleware, asyncHandler(dependencies.addTattooStudioController.handle));

  router.post("/login", asyncHandler(dependencies.loginController.handle));

  router.post("/vacancies/:tattooStudioId/create-vacancies", authMiddleware, asyncHandler(dependencies.createVacanciesController.handle))
  router.put("/vacancies/:tattooStudioId/update-vacancy/:id", authMiddleware, asyncHandler(dependencies.updateVacancyController.handle))
  router.get("/vacancies/list", authMiddleware, asyncHandler(dependencies.listVacancyController.handle))
  router.get("/vacancies/map", authMiddleware, asyncHandler(dependencies.listStudiosOnMapController.handle))
  router.get("/vacancies/:id/vacancies", authMiddleware, asyncHandler(dependencies.listVacancyByTattooStudioController.handle))
  router.get("/vacancies/:tattooStudioId/vacancies-date-range", authMiddleware, asyncHandler(dependencies.listVacancyByDateRangeAndTattooStudioController.handle))
  router.get("/vacancies/:id", authMiddleware, asyncHandler(dependencies.getVacancyController.handle))
  router.delete("/vacancies/:tattooStudioId/:id", authMiddleware, asyncHandler(dependencies.deleteVacancyController.handle))

  return router;
};
