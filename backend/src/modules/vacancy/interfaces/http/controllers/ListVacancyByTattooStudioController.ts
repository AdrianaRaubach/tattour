import type { Request, Response } from "express";
import { ListVacancyByTattooStudioUseCase } from "../../../application/use-cases/ListVacancyByTattooStudioUseCase.js";
import { NotImplementedError } from "../../../../../shared/errors/NotImplementedError.js";

export class ListVacancyByTattooStudioController { 
    constructor( private readonly listVacancyByTattooStudioUseCase: ListVacancyByTattooStudioUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const listVacancies = await this.listVacancyByTattooStudioUseCase.execute(request.params.id)
            return response.status(200).json(listVacancies)
        } catch (error) {
            if (error instanceof NotImplementedError) {
                return response.status(500).json({ message: error. message });
            }

            return response.status(500).json({ message: "Ocorreu um erro inexperado no servidor, tente novamente mais tarde"})
        }
    }
}