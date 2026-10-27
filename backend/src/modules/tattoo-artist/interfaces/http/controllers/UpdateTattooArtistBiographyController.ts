import type { Request, Response } from "express";
import { UpdateTattooArtistBiographyUseCase } from "../../../application/use-cases/UpdateTattooArtistBiographyUseCase.js";
import { artistProfileErrorStatus } from "../artistProfileErrorStatus.js";

export class UpdateTattooArtistBiographyController {
    constructor(private readonly useCase: UpdateTattooArtistBiographyUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const profile = await this.useCase.execute({
                tattooArtistId: request.params.id,
                userId: request.userId!,
                biography: request.body.biography,
            });
            return response.status(200).json(profile);
        } catch (error) {
            const status = artistProfileErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
