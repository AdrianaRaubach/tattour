import type { Request, Response } from "express";
import { DeletePortfolioPhotoUseCase } from "../../../application/use-cases/DeletePortfolioPhotoUseCase.js";
import { artistProfileErrorStatus } from "../artistProfileErrorStatus.js";

export class DeletePortfolioPhotoController {
    constructor(private readonly useCase: DeletePortfolioPhotoUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            await this.useCase.execute({ photoId: request.params.id, userId: request.userId! });
            return response.status(204).send();
        } catch (error) {
            const status = artistProfileErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
