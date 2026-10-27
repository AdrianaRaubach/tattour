import type { Request, Response } from "express";
import { AddPortfolioPhotosUseCase } from "../../../application/use-cases/AddPortfolioPhotosUseCase.js";
import { artistProfileErrorStatus } from "../artistProfileErrorStatus.js";

export class AddPortfolioPhotosController {
    constructor(private readonly useCase: AddPortfolioPhotosUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const portfolio = await this.useCase.execute({
                tattooArtistId: request.params.id,
                userId: request.userId!,
                photos: request.body.photos,
            });
            return response.status(201).json(portfolio);
        } catch (error) {
            const status = artistProfileErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
