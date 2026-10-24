import type { Request, Response } from "express";
import { ListStudiosOnMapUseCase } from "../../../application/use-cases/ListStudiosOnMapUseCase.js";
import { vacancyFiltersQuerySchema } from "../schemas/vacancyFiltersQuerySchema.js";

export class ListStudiosOnMapController {
    constructor(private readonly listStudiosOnMapUseCase: ListStudiosOnMapUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        const result = vacancyFiltersQuerySchema.safeParse(request.query);

        if (!result.success) {
            return response.status(400).json({ message: result.error.issues[0].message });
        }

        try {
            const studios = await this.listStudiosOnMapUseCase.execute(result.data);
            return response.status(200).json(studios);
        } catch (error) {
            console.error(error);
            return response.status(500).json({ message: "Ocorreu um erro inexperado no servidor, tente novamente mais tarde" });
        }
    };
}
