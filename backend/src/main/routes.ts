import { Router } from "express";

import { asyncHandler } from "../shared/http/asyncHandler.js";
import type { makeDependencies } from "./container.js";

type AppDependencies = ReturnType<typeof makeDependencies>;

export const createRoutes = (dependencies: AppDependencies): Router => {
  const router = Router();

  router.get("/health", (_request, response) => {
    return response.status(200).json({ status: "ok" });
  });

  router.post("/tattoo-artist/register", asyncHandler(dependencies.registerTattooArtistController.handle));
  router.get("/tattoo-artist/list", asyncHandler(dependencies.listTattooArtistsController.handle));
  router.get("/tattoo-artist/:id", asyncHandler(dependencies.getTattooArtistController.handle));
  router.put("/tattoo-artist/:id", asyncHandler(dependencies.updateTattooArtistController.handle));
  router.delete("/tattoo-artist/:id", asyncHandler(dependencies.deleteTattooArtistController.handle));
  router.put("/users/:userId/tattoo-artist", asyncHandler(dependencies.addTattooArtistController.handle));

  router.post("/tattoo-studio/register", asyncHandler(dependencies.registerTattooStudioController.handle));
  router.get("/tattoo-studio/list", asyncHandler(dependencies.listTattooStudioController.handle));
  router.get("/tattoo-studio/:id", asyncHandler(dependencies.getTattooStudioController.handle));
  router.put("/tattoo-studio/:id", asyncHandler(dependencies.updateTattooStudioController.handle));
  router.put("/tattoo-studio/additional-information/:id", asyncHandler(dependencies.updateTattooStudioInformationController.handle));
  router.delete("/tattoo-studio/:id", asyncHandler(dependencies.deleteTattooStudioController.handle));
  router.put("/users/:userId/tattoo-studio", asyncHandler(dependencies.addTattooStudioController.handle));

  router.post("/login", asyncHandler(dependencies.loginController.handle));

  router.post("/tattoo-studio/:id/create-vacancies", asyncHandler(dependencies.createVacancyController.handle))

  return router;
};
