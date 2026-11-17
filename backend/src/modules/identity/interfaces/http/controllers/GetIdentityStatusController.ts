import type { Request, Response } from "express";
import { GetIdentityStatusUseCase } from "../../../application/use-cases/GetIdentityStatusUseCase.js";
import { identityErrorResponse } from "../identityErrorResponse.js";

export class GetIdentityStatusController {
    constructor(private readonly useCase: GetIdentityStatusUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const status = await this.useCase.execute(request.userId!);
            return response.status(200).json(status);
        } catch (error) {
            const failure = identityErrorResponse(error);
            if (failure) return response.status(failure.status).json(failure.body);
            throw error;
        }
    };
}
