import type { Request, Response } from "express";
import { InvalidOpeningHoursError, UpdateOpeningHoursUseCase } from "../../../application/use-cases/UpdateOpeningHoursUseCase.js";
import { TattooStudioNotFoundError } from "../../../domain/errors/TattooStudioNotFoundError.js";
import { ForbiddenError } from "../../../../../shared/errors/ForbiddenError.js";

export class UpdateOpeningHoursController {
    constructor(private readonly updateOpeningHoursUseCase: UpdateOpeningHoursUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const openingHours = await this.updateOpeningHoursUseCase.execute({
                tattooStudioId: request.params.id,
                userId: request.userId!,
                openingHours: request.body.openingHours,
            });
            return response.status(200).json(openingHours);
        } catch (error) {
            if (error instanceof TattooStudioNotFoundError) {
                return response.status(404).json({ message: error.message });
            }
            if (error instanceof ForbiddenError) {
                return response.status(403).json({ message: error.message });
            }
            if (error instanceof InvalidOpeningHoursError) {
                return response.status(400).json({ message: error.message });
            }
            throw error;
        }
    };
}
