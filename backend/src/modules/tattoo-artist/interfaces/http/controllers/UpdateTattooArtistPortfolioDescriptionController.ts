import type { Request, Response } from "express";
import { UpdateTattooArtistPortfolioDescriptionUseCase } from "../../../application/use-cases/UpdateTattooArtistPortfolioDescriptionUseCase.js";
import { artistProfileErrorStatus } from "../artistProfileErrorStatus.js";

export class UpdateTattooArtistPortfolioDescriptionController {
    constructor(private readonly useCase: UpdateTattooArtistPortfolioDescriptionUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const portfolio = await this.useCase.execute({
                tattooArtistId: request.params.id,
                userId: request.userId!,
                description: request.body.description,
            });
            return response.status(200).json(portfolio);
        } catch (error) {
            const status = artistProfileErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
