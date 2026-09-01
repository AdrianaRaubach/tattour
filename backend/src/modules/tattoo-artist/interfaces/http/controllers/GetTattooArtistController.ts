import type { Request, Response } from "express";
import { GetTattooArtistUseCase } from "../../../application/use-cases/GetTattooArtistUseCase.js";
import { NotImplementedError } from "../../../../../shared/errors/NotImplementedError.js";
import { TattooArtistNotFoundError } from "../../../domain/errors/TattooArtistNotFoundError.js";

export class GetTattooArtistController {
    constructor(private readonly getTattooArtistsUseCase: GetTattooArtistUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const tattooArtist = await this.getTattooArtistsUseCase.execute(request.params.id)
            return response.status(200).json(tattooArtist)
        } catch (error) {
            if (error instanceof NotImplementedError) {
                return response.status(500).json({ message: error.message});
            }
            if (error instanceof TattooArtistNotFoundError) {
                return response.status(400).json({ message: error.message });
            }

            return response.status(500).json({ message: "Ocorreu um erro inesperado no servidor, tente novamente mais tarde" });
        }
    }
}