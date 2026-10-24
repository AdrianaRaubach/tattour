import type { Request, Response } from "express";
import { InvalidTattooStudioInformationError, UpdateTattooStudioInformationUseCase } from "../../../application/use-cases/UpdateTattooStudioInformationUseCase.js";
import { TattooStudioNotFoundError } from "../../../domain/errors/TattooStudioNotFoundError.js";

export class UpdateTattooStudioInformationController {
    constructor(private readonly updateTattooStudioInformationUseCase: UpdateTattooStudioInformationUseCase){};

    handle = async (request: Request, response: Response): Promise<Response> => {
        const { id } = request.params;
        const { description, capacity, additionalInformation } = request.body;

        try {
            await this.updateTattooStudioInformationUseCase.execute({ id, description, capacity, additionalInformation });
            return response.status(204).send();
        } catch (error) {
            if (error instanceof TattooStudioNotFoundError) {
                return response.status(404).json({ message: error.message });
            }
            if (error instanceof InvalidTattooStudioInformationError) {
                return response.status(400).json({ message: error.message });
            }

            throw error;
        }
    }
}