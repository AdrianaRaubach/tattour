import type { Request, Response } from "express";
import { DeleteStudioEnvironmentUseCase } from "../../../application/use-cases/DeleteStudioEnvironmentUseCase.js";
import { studioPhotoErrorStatus } from "../studioPhotoErrorStatus.js";

export class DeleteStudioEnvironmentController {
    constructor(private readonly useCase: DeleteStudioEnvironmentUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            await this.useCase.execute({ environmentId: request.params.id, userId: request.userId! });
            return response.status(204).send();
        } catch (error) {
            const status = studioPhotoErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
