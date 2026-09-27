import type { Request, Response } from "express";
import { ListVacancyUseCase } from "../../../application/use-cases/ListVacancyUseCase.js";
import { NotImplementedError } from "../../../../../shared/errors/NotImplementedError.js";

export class ListVacancyController { 
    constructor( private readonly listVacancyUseCase: ListVacancyUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const listVacancies = await this.listVacancyUseCase.execute(
                request.query
            )
            return response.status(200).json(listVacancies)
        } catch (error) {
            if (error instanceof NotImplementedError) {
                return response.status(500).json({ message: error. message });
            }

            return response.status(500).json({ message: "Ocorreu um erro inexperado no servidor, tente novamente mais tarde"})
        }
    }
}