import type { Request, Response } from "express";

import { InvalidAddressDataError } from "../../../../../shared/domain/entities/Address.js";
import { UserNotFoundError } from "../../../../users/domain/errors/UserNotFoundError.js";
import { AddTattooArtistUseCase, CpfAlreadyInUseError, TattooArtistAlreadyExistisError } from "../../../application/use-cases/AddTattooArtistUseCase.js";
import { InvalidTattooArtistDataError } from "../../../domain/entities/TattooArtist.js";

export class AddTattooArtistController {
    constructor(private readonly addTattooArtistUseCase: AddTattooArtistUseCase) {}

    handle = async (request: Request, response: Response): Promise<Response> => {
        const { userId } = request.params;
        const { name, cpf, address } = request.body;

        try {
            const artist = await this.addTattooArtistUseCase.execute({ userId, name, cpf, address });

            return response.status(201).json({
                id: artist.id,
                userId: artist.userId,
                name: artist.name,
                cpf: artist.cpf,
                address: artist.address,
                createdAt: artist.createdAt,
                updatedAt: artist.updatedAt
            });
        } catch (error) {
            if (error instanceof UserNotFoundError) {
                return response.status(404).json({ message: error.message });
            }
            if (error instanceof TattooArtistAlreadyExistisError || error instanceof CpfAlreadyInUseError) {
                return response.status(409).json({ message: error.message });
            }
            if (error instanceof InvalidTattooArtistDataError || error instanceof InvalidAddressDataError) {
                return response.status(400).json({ message: error.message });
            }

            throw error;
        }
    }
}