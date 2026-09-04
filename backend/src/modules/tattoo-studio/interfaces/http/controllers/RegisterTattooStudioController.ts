import type { Request, Response } from "express";

import {
    EmailAlreadyInUseError,
} from "../../../../users/application/use-cases/CreateUserUseCase.js"
import { CpfOrCnpjAlreadyInUseError } from "../../../../tattoo-studio/application/use-cases/RegisterTattooStudioUseCase.js";
import { InvalidUserDataError } from "../../../../users/domain/entities/User.js";
import { InvalidAddressDataError } from "../../../../../shared/domain/entities/Address.js";
import { RegisterTattooStudioUseCase } from "../../../application/use-cases/RegisterTattooStudioUseCase.js";
import { InvalidTattooStudioDataError } from "../../../domain/entities/TattooStudio.js";

export class RegisterTattooStudioController {
    constructor(private readonly registerTattooStudioUseCase: RegisterTattooStudioUseCase) {}

    handle = async (request: Request, response: Response): Promise<Response> => {
        const { tattooStudioName, email, cpfOrCnpj, password, address } = request.body;

        try {
            const { user, studio } = await this.registerTattooStudioUseCase.execute({ tattooStudioName, email, cpfOrCnpj, password, address });
            return response.status(201).json({
                id: studio.id,
                userId: user.id,
                tattooStudioName: studio.tattooStudioName,
                email: user.email,
                cpfOrCnpj: studio.cpfOrCnpj,
                createdAt: studio.createdAt
            });
        } catch (error) {
            if (error instanceof EmailAlreadyInUseError || error instanceof CpfOrCnpjAlreadyInUseError) {
                return response.status(409).json({ message: error.message });
            }

            if (error instanceof InvalidTattooStudioDataError || error instanceof InvalidUserDataError || error instanceof InvalidAddressDataError) {
                return response.status(400).json({ message: error.message });
            }

            throw error;
        }

    }
}