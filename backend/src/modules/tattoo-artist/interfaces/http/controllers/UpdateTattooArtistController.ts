import type { Request, Response } from "express";

import { CpfBelongsToAnotherUserError } from "../../../../tattoo-artist/application/use-cases/UpdateTattooArtistUseCase.js";
import { InvalidAddressDataError } from "../../../../../shared/domain/entities/Address.js";
import { UpdateTattooArtistUseCase } from "../../../application/use-cases/UpdateTattooArtistUseCase.js";
import { InvalidTattooArtistDataError } from "../../../domain/entities/TattooArtist.js";
import { TattooArtistNotFoundError } from "../../../../tattoo-artist/domain/errors/TattooArtistNotFoundError.js";

export class UpdateTattooArtistController {
    constructor(private readonly updateTattooArtistUseCase: UpdateTattooArtistUseCase) {}

    handle = async (request: Request, response: Response): Promise<Response> => {
        const { id } = request.params;
        const { name, cpf, address } = request.body;

        try {
            const { artist } = await this.updateTattooArtistUseCase.execute({ id, name, cpf, address });
            return response.status(200).json({
                id: artist.id,
                userId: artist.userId,
                name: artist.name,
                cpf: artist.cpf,
                address: artist.address,
                createdAt: artist.createdAt,
                updatedAt: artist.updatedAt
            });
        } catch (error) {

            if (error instanceof TattooArtistNotFoundError) {
                return response.status(404).json({ message: error.message });
            }

            if (error instanceof CpfBelongsToAnotherUserError) {
                return response.status(409).json({ message: error.message });
            }

            if (error instanceof InvalidTattooArtistDataError || error instanceof InvalidAddressDataError) {
                return response.status(400).json({ message: error.message });
            }


            throw error;
        }

    }
}