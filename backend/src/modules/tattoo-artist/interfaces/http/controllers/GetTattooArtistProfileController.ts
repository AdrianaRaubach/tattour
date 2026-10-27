import type { Request, Response } from "express";
import { GetTattooArtistProfileUseCase } from "../../../application/use-cases/GetTattooArtistProfileUseCase.js";
import { artistProfileErrorStatus } from "../artistProfileErrorStatus.js";

export class GetTattooArtistProfileController {
    constructor(private readonly useCase: GetTattooArtistProfileUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const profile = await this.useCase.execute(request.params.id);
            return response.status(200).json(profile);
        } catch (error) {
            const status = artistProfileErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
