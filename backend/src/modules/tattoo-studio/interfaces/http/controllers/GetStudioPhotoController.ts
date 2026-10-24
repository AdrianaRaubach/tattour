import type { Request, Response } from "express";
import { GetStudioPhotoUseCase } from "../../../application/use-cases/GetStudioPhotoUseCase.js";
import { studioPhotoErrorStatus } from "../studioPhotoErrorStatus.js";

export class GetStudioPhotoController {
    constructor(private readonly useCase: GetStudioPhotoUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const photo = await this.useCase.execute(request.params.id);
            return response
                .status(200)
                .set({ "Content-Type": photo.mimeType, "Cache-Control": "public, max-age=31536000, immutable" })
                .send(photo.data);
        } catch (error) {
            const status = studioPhotoErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
