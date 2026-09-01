import type { Request, Response } from "express";
import { ListTattooArtistsUseCase } from "../../../application/use-cases/ListTattooArtistsUseCase.js";
import { NotImplementedError } from "../../../../../shared/errors/NotImplementedError.js";

export class ListTattooArtistsController {
    constructor(private readonly listTattooArtistsUseCase: ListTattooArtistsUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const tattooArtists = await this.listTattooArtistsUseCase.execute()
            return response.status(200).json(tattooArtists)
        } catch (error) {
            if (error instanceof NotImplementedError) {
                return response.status(500).json({ message: error.message});
            }

            return response.status(500).json({ message: "Ocorreu um erro inesperado no servidor, tente novamente mais tarde" });
        }
    }
}