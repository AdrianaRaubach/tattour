import type { Request, Response } from "express";
import { GetTattooStudioUseCase } from "../../../application/use-cases/GetTattooStudioUseCase.js";
import { NotImplementedError } from "../../../../../shared/errors/NotImplementedError.js";
import { TattooStudioNotFoundError } from "../../../domain/errors/TattooStudioNotFoundError.js";

export class GetTattooStudioController {
    constructor(private readonly getTattooStudiosUseCase: GetTattooStudioUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const tattooStudio = await this.getTattooStudiosUseCase.execute(request.params.id)
            return response.status(200).json(tattooStudio)
        } catch (error) {
            if (error instanceof NotImplementedError) {
                return response.status(500).json({ message: error.message});
            }
            if (error instanceof TattooStudioNotFoundError) {
                return response.status(400).json({ message: error.message });
            }

            return response.status(500).json({ message: "Ocorreu um erro inesperado no servidor, tente novamente mais tarde" });
        }
    }
}