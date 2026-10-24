import type { Request, Response } from "express";
import { CreateStudioEnvironmentUseCase } from "../../../application/use-cases/CreateStudioEnvironmentUseCase.js";
import { studioPhotoErrorStatus } from "../studioPhotoErrorStatus.js";

export class CreateStudioEnvironmentController {
    constructor(private readonly useCase: CreateStudioEnvironmentUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const environment = await this.useCase.execute({
                tattooStudioId: request.params.id,
                userId: request.userId!,
                name: request.body.name,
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
