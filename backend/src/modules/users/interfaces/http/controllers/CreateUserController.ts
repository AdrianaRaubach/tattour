import type { Request, Response } from "express";

import {
  CreateUserUseCase,
  EmailAlreadyInUseError
} from "../../../application/use-cases/CreateUserUseCase.js";
import { InvalidUserDataError } from "../../../domain/entities/User.js";

export class CreateUserController {
  constructor(private readonly createUserUseCase: CreateUserUseCase) {}

  handle = async (request: Request, response: Response): Promise<Response> => {
    const { email, password } = request.body;

    try {
      const user = await this.createUserUseCase.execute({ email, password });

      return response.status(201).json({
        id: user.id,
        email: user.email,
        createdAt: user.createdAt
      });
    } catch (error) {
      if (error instanceof EmailAlreadyInUseError) {
        return response.status(409).json({ message: error.message });
      }

      if (error instanceof InvalidUserDataError) {
        return response.status(400).json({ message: error.message });
      }

      throw error;
    }
  };
}
