import type { Request, Response } from "express";

import { CreateVacanciesUseCase,
    InvalidInfrastructureError,
    InvalidVacancyDataError
 } from "../../../application/use-cases/CreateVacanciesUseCase.js";
import { TattooStudioNotFoundError } from "../../../../tattoo-studio/domain/errors/TattooStudioNotFoundError.js";

export class CreateVacanciesController {
  constructor(private readonly createVacanciesUseCase: CreateVacanciesUseCase) {}

  handle = async (request: Request, response: Response): Promise<Response> => {
    const { tattooStudioId } = request.params;

    try {
      const vacancies = await this.createVacanciesUseCase.execute(tattooStudioId, request.body)
      return response.status(201).json(
        vacancies.map((vacancy) => ({
            id: vacancy.id,
            date: vacancy.date,
            startTime: vacancy.startTime,
            endTime: vacancy.endTime,
            percentageValue: vacancy.percentageValue,
            dailyRate: vacancy.dailyRate,
            tattooStudioId: vacancy.tattooStudioId,
            infrastructureIds: vacancy.infrastructureIds,
            createdAt: vacancy.createdAt,
            updatedAt: vacancy.updatedAt,

        }))
      )
    } catch (error) {
      if (error instanceof TattooStudioNotFoundError) {
        return response.status(404).json({ message: error.message });
      }

      if (error instanceof InvalidVacancyDataError || error instanceof InvalidInfrastructureError) {
        return response.status(400).json({ message: error.message });
      }

      throw error;
    }
  };
}
