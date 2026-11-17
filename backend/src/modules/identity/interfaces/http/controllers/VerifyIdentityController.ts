import type { Request, Response } from "express";
import { VerifyIdentityUseCase } from "../../../application/use-cases/VerifyIdentityUseCase.js";
import { identityErrorResponse } from "../identityErrorResponse.js";

export class VerifyIdentityController {
    constructor(private readonly useCase: VerifyIdentityUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const result = await this.useCase.execute({ userId: request.userId!, data: request.body });
            return response.status(200).json(result);
        } catch (error) {
            const failure = identityErrorResponse(error);
            if (failure) return response.status(failure.status).json(failure.body);
            throw error;
        }
    };
}
