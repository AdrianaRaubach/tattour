import type { Request, Response } from "express";
import { SetFavoriteStudioUseCase } from "../../../application/use-cases/SetFavoriteStudioUseCase.js";
import { favoriteErrorStatus } from "../favoriteErrorStatus.js";

export class SetFavoriteStudioController {
    constructor(private readonly setFavoriteStudioUseCase: SetFavoriteStudioUseCase) {}

    public handleFor = (favorited: boolean) => async (request: Request, response: Response): Promise<Response> => {
        try {
            const result = await this.setFavoriteStudioUseCase.execute({
                userId: request.userId!,
                tattooStudioId: request.params.tattooStudioId,
                favorited,
            });
            return response.status(200).json(result);
        } catch (error) {
            const status = favoriteErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
