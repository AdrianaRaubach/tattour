import type { Request, Response } from "express";

import {
  CpfAlreadyInUseError,
  CreateUserUseCase,
  EmailAlreadyInUseError
} from "../../../application/use-cases/CreateUserUseCase.js";
import { InvalidUserDataError } from "../../../domain/entities/User.js";

export class CreateUserController {
  constructor(private readonly createUserUseCase: CreateUserUseCase) {}

  handle = async (request: Request, response: Response): Promise<Response> => {
    const { name, email, cpf, password } = request.body;

    try {
      const user = await this.createUserUseCase.execute({ name, email, cpf, password });

      return response.status(201).json({
        id: user.id,
        name: user.name,
        email: user.email,
        cpf: user.cpf,
        createdAt: user.createdAt
      });
    } catch (error) {
      if (error instanceof EmailAlreadyInUseError || error instanceof CpfAlreadyInUseError) {
        return response.status(409).json({ message: error.message });
      }

      if (error instanceof InvalidUserDataError) {
        return response.status(400).json({ message: error.message });
      }

      throw error;
    }
  };
}
