import type { Request, Response } from "express";
import { DeleteVacancyUseCase } from "../../../application/use-cases/DeleteVacancyUseCase.js";
import { NotImplementedError } from "../../../../../shared/errors/NotImplementedError.js";
import { VacancyNotFoundError } from "../../../domain/errors/VacancyNotFoundError.js";
import { VacancyBelongsToAnotherStudio } from "../../../domain/errors/VacancyBelongsToAnotherStudio.js";

export class DeleteVacancyController { 
    constructor( private readonly deleteVacancyUseCase: DeleteVacancyUseCase) {}

    handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const { tattooStudioId, id } = request.params;
            const vacancy = await this.deleteVacancyUseCase.execute(tattooStudioId, id)
            return response.status(204).send()
        } catch (error) {
            if (error instanceof NotImplementedError) {
                return response.status(500).json({ message: error. message });
            }

            if (error instanceof VacancyNotFoundError) {
                return response.status(404).json({ message: error. message });
            }

            if (error instanceof VacancyBelongsToAnotherStudio) {
                return response.status(403).json({ message: error. message });
            }

            return response.status(500).json({ message: "Ocorreu um erro inexperado no servidor, tente novamente mais tarde"})
        }
    }
}