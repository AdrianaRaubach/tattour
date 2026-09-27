import type { Request, Response } from "express";
import { ListTattooStudioUseCase } from "../../../application/use-cases/ListTattooStudioUseCase.js";
import { NotImplementedError } from "../../../../../shared/errors/NotImplementedError.js";

export class ListTattooStudioController {
    constructor(private readonly listTattooStudioUseCase: ListTattooStudioUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const listTattooStudio = await this.listTattooStudioUseCase.execute()
            return response.status(200).json(listTattooStudio)
        } catch (error) {
            if (error instanceof NotImplementedError) {
                return response.status(500).json({ message: error.message});
            }

            return response.status(500).json({ message: "Ocorreu um erro inesperado no servidor, tente novamente mais tarde" });
        }
    }
}