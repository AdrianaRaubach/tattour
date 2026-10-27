import type { Request, Response } from "express";
import { GetTattooArtistProfilePhotoUseCase } from "../../../application/use-cases/GetTattooArtistProfilePhotoUseCase.js";
import { artistProfileErrorStatus } from "../artistProfileErrorStatus.js";

export class GetTattooArtistProfilePhotoController {
    constructor(private readonly useCase: GetTattooArtistProfilePhotoUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const photo = await this.useCase.execute(request.params.id);
            return response
                .status(200)
                .set({ "Content-Type": photo.mimeType, "Cache-Control": "public, max-age=31536000, immutable" })
                .send(photo.data);
        } catch (error) {
            const status = artistProfileErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
