import { DeleteTattooStudioUseCase } from "../../../../tattoo-studio/application/use-cases/DeleteTattooStudioUseCase.js";
import { TattooStudioNotFoundError } from "../../../domain/errors/TattooStudioNotFoundError.js";
import type { Request, Response } from "express";

export class DeleteTattooStudioController {
    constructor(private readonly deleteTattooStudioUseCase: DeleteTattooStudioUseCase) {}

    handle = async (request: Request, response: Response): Promise<Response> => {
        const { id } = request.params;

        try {
            await this.deleteTattooStudioUseCase.execute(id);
            return response.status(204).send();
        } catch (error) {
            if (error instanceof TattooStudioNotFoundError) {
                return response.status(404).json({ message: error.message});
            }

            throw error;
        }

    }}