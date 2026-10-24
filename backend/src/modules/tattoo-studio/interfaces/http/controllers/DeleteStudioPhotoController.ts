import type { Request, Response } from "express";
import { DeleteStudioPhotoUseCase } from "../../../application/use-cases/DeleteStudioPhotoUseCase.js";
import { studioPhotoErrorStatus } from "../studioPhotoErrorStatus.js";

export class DeleteStudioPhotoController {
    constructor(private readonly useCase: DeleteStudioPhotoUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            await this.useCase.execute({ photoId: request.params.id, userId: request.userId! });
            return response.status(204).send();
        } catch (error) {
            const status = studioPhotoErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
