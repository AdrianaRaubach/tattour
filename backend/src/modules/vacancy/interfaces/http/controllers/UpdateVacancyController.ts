import type { Request, Response } from "express";

import { UpdateVacancyUseCase } from "../../../application/use-cases/UpdateVacancyUseCase.js";
import { VacancyNotFoundError } from "../../../domain/errors/VacancyNotFoundError.js";
import { InvalidInfrastructureError, InvalidVacancyDataError } from "../../../application/use-cases/CreateVacanciesUseCase.js";
import { TattooStudioNotFoundError } from "../../../../tattoo-studio/domain/errors/TattooStudioNotFoundError.js";
import { VacancyBelongsToAnotherStudio } from "../../../domain/errors/VacancyBelongsToAnotherStudio.js";

export class UpdateVacancyController {
  constructor(private readonly updateVacancyUseCase: UpdateVacancyUseCase) {}

  handle = async (request: Request, response: Response): Promise<Response> => {
    const { id, tattooStudioId } = request.params;
    const { date, startTime, endTime, infrastructureIds, percentageValue, dailyRate } =  request.body;

    try {
      const result = await this.updateVacancyUseCase.execute(tattooStudioId, {
        id, dailyRate, date, endTime, infrastructureIds, percentageValue, startTime 
      });
      return response.status(200).json(result.vacancy)
    } catch (error) {
      if (error instanceof VacancyNotFoundError) {
        return response.status(404).json({ message: error.message });
      }
      if (error instanceof TattooStudioNotFoundError) {
        return response.status(404).json({ message: error.message });
      }
      if (error instanceof VacancyBelongsToAnotherStudio) {
        return response.status(403).json({ message: error.message });
      }

      if (error instanceof InvalidVacancyDataError || error instanceof InvalidInfrastructureError) {
        return response.status(400).json({ message: error.message });
      }

      throw error;
    }
  };
}
