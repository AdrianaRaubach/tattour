import express from "express";
import type { NextFunction, Request, Response } from "express";
import swaggerUi from "swagger-ui-express";

import type { makeDependencies } from "./container.js";
import { createRoutes } from "./routes.js";
import { swaggerSpec } from "./swagger.js";

type AppDependencies = ReturnType<typeof makeDependencies>;

export const createApp = (dependencies: AppDependencies) => {
  const app = express();

  app.use(express.json({ limit: "40mb" }));
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use(createRoutes(dependencies));

  app.use((error: Error, _request: Request, response: Response, _next: NextFunction) => {
    console.error(error);
    return response.status(500).json({ message: "Erro interno do servidor" });
  });

  return app;
};
