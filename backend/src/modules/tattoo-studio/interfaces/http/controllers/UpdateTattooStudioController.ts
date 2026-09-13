import type { Request, Response } from "express";

import { CnpjBelongsToAnotherUserError } from "../../../../tattoo-studio/application/use-cases/UpdateTattooStudioUseCase.js";
import { InvalidAddressDataError } from "../../../../../shared/domain/entities/Address.js";
import { UpdateTattooStudioUseCase } from "../../../application/use-cases/UpdateTattooStudioUseCase.js";
import { InvalidTattooStudioDataError } from "../../../domain/entities/TattooStudio.js";
import { TattooStudioNotFoundError } from "../../../../tattoo-studio/domain/errors/TattooStudioNotFoundError.js";

export class UpdateTattooStudioController {
    constructor(private readonly updateTattooStudioUseCase: UpdateTattooStudioUseCase) {}

    handle = async (request: Request, response: Response): Promise<Response> => {
        const { id } = request.params;
        const { tattooStudioName, cnpj, address } = request.body;

        try {
            const { studio } = await this.updateTattooStudioUseCase.execute({ id, tattooStudioName, cnpj, address });
            return response.status(200).json({
                id: studio.id,
                userId: studio.userId,
                tattooStudioName: studio.tattooStudioName,
                cnpj: studio.cnpj,
                address: studio.address,
                createdAt: studio.createdAt,
                updatedAt: studio.updatedAt
            });
        } catch (error) {

            if (error instanceof TattooStudioNotFoundError) {
                return response.status(404).json({ message: error.message });
            }

            if (error instanceof CnpjBelongsToAnotherUserError) {
                return response.status(409).json({ message: error.message });
            }

            if (error instanceof InvalidTattooStudioDataError || error instanceof InvalidAddressDataError) {
                return response.status(400).json({ message: error.message });
            }


            throw error;
        }

    }
}