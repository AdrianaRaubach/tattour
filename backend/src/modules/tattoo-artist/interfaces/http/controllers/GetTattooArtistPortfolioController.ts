import type { Request, Response } from "express";
import { GetTattooArtistPortfolioUseCase } from "../../../application/use-cases/GetTattooArtistPortfolioUseCase.js";
import { artistProfileErrorStatus } from "../artistProfileErrorStatus.js";

export class GetTattooArtistPortfolioController {
    constructor(private readonly useCase: GetTattooArtistPortfolioUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const portfolio = await this.useCase.execute(request.params.id);
            return response.status(200).json(portfolio);
        } catch (error) {
            const status = artistProfileErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
