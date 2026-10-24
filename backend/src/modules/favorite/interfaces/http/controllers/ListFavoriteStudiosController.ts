import type { Request, Response } from "express";
import { ListFavoriteStudiosUseCase } from "../../../application/use-cases/ListFavoriteStudiosUseCase.js";
import { favoriteErrorStatus } from "../favoriteErrorStatus.js";

export class ListFavoriteStudiosController {
    constructor(private readonly listFavoriteStudiosUseCase: ListFavoriteStudiosUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const studios = await this.listFavoriteStudiosUseCase.execute(request.userId!);
            return response.status(200).json(studios);
        } catch (error) {
            const status = favoriteErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
