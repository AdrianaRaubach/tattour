import { Router } from "express";

import { asyncHandler } from "../shared/http/asyncHandler.js";
import type { makeDependencies } from "./container.js";

type AppDependencies = ReturnType<typeof makeDependencies>;

export const createRoutes = (dependencies: AppDependencies): Router => {
  const router = Router();

  router.get("/health", (_request, response) => {
    return response.status(200).json({ status: "ok" });
  });

  router.post("/users", asyncHandler(dependencies.createUserController.handle));
  router.post("/tattoo-artist/register", asyncHandler(dependencies.registerTattooArtistController.handle));

  return router;
};
