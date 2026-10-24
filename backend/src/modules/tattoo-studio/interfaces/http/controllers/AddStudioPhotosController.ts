import type { Request, Response } from "express";
import { AddStudioPhotosUseCase } from "../../../application/use-cases/AddStudioPhotosUseCase.js";
import { studioPhotoErrorStatus } from "../studioPhotoErrorStatus.js";

export class AddStudioPhotosController {
    constructor(private readonly useCase: AddStudioPhotosUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const environment = await this.useCase.execute({
                environmentId: request.params.id,
                userId: request.userId!,
                photos: request.body.photos,
            });
            return response.status(201).json(environment);
        } catch (error) {
            const status = studioPhotoErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
