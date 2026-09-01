import type { Request, Response } from "express";

import {
    EmailAlreadyInUseError,
} from "../../../../users/application/use-cases/CreateUserUseCase.js"
import { CpfAlreadyInUseError } from "../../../application/use-cases/RegisterTattooArtistUseCase.js";
import { InvalidUserDataError } from "../../../../users/domain/entities/User.js";
import { InvalidAddressDataError } from "../../../../../shared/domain/entities/Address.js";
import { RegisterTattooArtistUseCase } from "../../../application/use-cases/RegisterTattooArtistUseCase.js";
import { InvalidTattooArtistDataError } from "../../../domain/entities/TattooArtist.js";

export class RegisterTattooArtistController {
    constructor(private readonly registerTattooArtistUseCase: RegisterTattooArtistUseCase) {}

    handle = async (request: Request, response: Response): Promise<Response> => {
        const {name, email, cpf, password, address } = request.body;

        try {
            const { user, artist } = await this.registerTattooArtistUseCase.execute({ name, email, cpf, password, address });
            return response.status(201).json({
                id: artist.id,
                userId: user.id,
                name: artist.name,
                email: user.email,
                cpf: artist.cpf,
                createdAt: artist.createdAt
            });
        } catch (error) {
            if (error instanceof EmailAlreadyInUseError || error instanceof CpfAlreadyInUseError) {
                return response.status(409).json({ message: error.message });
            }

            if (error instanceof InvalidTattooArtistDataError || error instanceof InvalidUserDataError || error instanceof InvalidAddressDataError) {
                return response.status(400).json({ message: error.message });
            }

            throw error;
        }

    }
}