import type { Request, Response } from "express";
import { GetVacancyUseCase } from "../../../application/use-cases/GetVacancyUseCase.js";
import { NotImplementedError } from "../../../../../shared/errors/NotImplementedError.js";
import { VacancyNotFoundError } from "../../../domain/errors/VacancyNotFoundError.js";

export class GetVacancyController { 
    constructor( private readonly getVacancyUseCase: GetVacancyUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const vacancy = await this.getVacancyUseCase.execute(request.params.id)
            return response.status(200).json(vacancy)
        } catch (error) {
            if (error instanceof NotImplementedError) {
                return response.status(500).json({ message: error. message });
            }
            if ( error instanceof VacancyNotFoundError) {
                return response.status(404).json({ message: error.message });
            }

            return response.status(500).json({ message: "Ocorreu um erro inexperado no servidor, tente novamente mais tarde"})
        }
    }
}