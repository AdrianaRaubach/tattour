import type { Request, Response } from "express";
import { SearchTattooStudiosUseCase } from "../../../application/use-cases/SearchTattooStudiosUseCase.js";
import { studioSearchQuerySchema } from "../schemas/studioSearchQuerySchema.js";

export class SearchTattooStudiosController {
    constructor(private readonly searchTattooStudiosUseCase: SearchTattooStudiosUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        const result = studioSearchQuerySchema.safeParse(request.query);
        if (!result.success) {
            return response.status(400).json({ message: result.error.issues[0].message });
        }

        const studios = await this.searchTattooStudiosUseCase.execute(result.data, request.userId);
        return response.status(200).json(studios);
    };
}
