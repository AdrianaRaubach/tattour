import { DeleteTattooArtistUseCase } from "../../../../tattoo-artist/application/use-cases/DeleteTattooArtistUseCase.js";
import { TattooArtistNotFoundError } from "../../../domain/errors/TattooArtistNotFoundError.js";
import type { Request, Response } from "express";

export class DeleteTattooArtistController {
    constructor(private readonly deleteTattooArtistUseCase: DeleteTattooArtistUseCase) {}

    handle = async (request: Request, response: Response): Promise<Response> => {
        const { id } = request.params;

        try {
            await this.deleteTattooArtistUseCase.execute(id);
            return response.status(204).send();
        } catch (error) {
            if (error instanceof TattooArtistNotFoundError) {
                return response.status(404).json({ message: error.message});
            }
            throw error;
        }

    }}