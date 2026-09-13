import type { Request, Response } from "express";

import { InvalidAddressDataError } from "../../../../../shared/domain/entities/Address.js";
import { UserNotFoundError } from "../../../../users/domain/errors/UserNotFoundError.js";
import { AddTattooStudioUseCase, CnpjAlreadyInUseError, TattooStudioAlreadyExistisError } from "../../../application/use-cases/AddTattooStudioUseCase.js";
import { InvalidTattooStudioDataError } from "../../../domain/entities/TattooStudio.js";

export class AddTattooStudioController {
    constructor(private readonly addTattooStudioUseCase: AddTattooStudioUseCase) {}

    handle = async (request: Request, response: Response): Promise<Response> => {
        const { userId } = request.params;
        const { tattooStudioName, cnpj, address } = request.body;

        try {
            const studio = await this.addTattooStudioUseCase.execute({ userId, tattooStudioName, cnpj, address });

            return response.status(201).json({
                id: studio.id,
                userId: studio.userId,
                tattooStudioName: studio.tattooStudioName,
                cnpj: studio.cnpj,
                address: studio.address,
                createdAt: studio.createdAt,
                updatedAt: studio.updatedAt
            });
        } catch (error) {
            if (error instanceof UserNotFoundError) {
                return response.status(404).json({ message: error.message });
            }
            if (error instanceof TattooStudioAlreadyExistisError || error instanceof CnpjAlreadyInUseError) {
                return response.status(409).json({ message: error.message });
            }
            if (error instanceof InvalidTattooStudioDataError || error instanceof InvalidAddressDataError) {
                return response.status(400).json({ message: error.message });
            }

            throw error;
        }
    }
}