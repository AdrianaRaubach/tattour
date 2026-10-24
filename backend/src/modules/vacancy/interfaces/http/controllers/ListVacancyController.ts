import type { Request, Response } from "express";
import { ListVacancyUseCase } from "../../../application/use-cases/ListVacancyUseCase.js";
import { vacancyFiltersQuerySchema } from "../schemas/vacancyFiltersQuerySchema.js";

export class ListVacancyController { 
    constructor( private readonly listVacancyUseCase: ListVacancyUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        const result = vacancyFiltersQuerySchema.safeParse(request.query);
        
        if(!result.success) {
            return response.status(400).json({ message: result.error.issues[0].message })
        }

        try {
            const listVacancies = await this.listVacancyUseCase.execute(
                result.data
            )
            return response.status(200).json(listVacancies)
        } catch (error) {

            return response.status(500).json({ message: "Ocorreu um erro inexperado no servidor, tente novamente mais tarde"})
        }
    }
}