import type { Request, Response } from "express";
import { DeleteTattooArtistProfilePhotoUseCase } from "../../../application/use-cases/DeleteTattooArtistProfilePhotoUseCase.js";
import { artistProfileErrorStatus } from "../artistProfileErrorStatus.js";

export class DeleteTattooArtistProfilePhotoController {
    constructor(private readonly useCase: DeleteTattooArtistProfilePhotoUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            await this.useCase.execute({ tattooArtistId: request.params.id, userId: request.userId! });
            return response.status(204).send();
        } catch (error) {
            const status = artistProfileErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
