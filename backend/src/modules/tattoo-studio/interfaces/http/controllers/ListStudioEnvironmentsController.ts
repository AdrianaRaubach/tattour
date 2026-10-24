import type { Request, Response } from "express";
import { ListStudioEnvironmentsUseCase } from "../../../application/use-cases/ListStudioEnvironmentsUseCase.js";
import { studioPhotoErrorStatus } from "../studioPhotoErrorStatus.js";

export class ListStudioEnvironmentsController {
    constructor(private readonly useCase: ListStudioEnvironmentsUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const environments = await this.useCase.execute(request.params.id);
            return response.status(200).json(environments);
        } catch (error) {
            const status = studioPhotoErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
