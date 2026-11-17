import type { Request, Response } from "express";
import { CreateIdentityChallengeUseCase } from "../../../application/use-cases/CreateIdentityChallengeUseCase.js";
import { identityErrorResponse } from "../identityErrorResponse.js";

export class CreateIdentityChallengeController {
    constructor(private readonly useCase: CreateIdentityChallengeUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const challenge = await this.useCase.execute(request.userId!);
            return response.status(201).json({
                challengeId: challenge.id,
                action: challenge.action,
                expiresAt: challenge.expiresAt,
            });
        } catch (error) {
            const failure = identityErrorResponse(error);
            if (failure) return response.status(failure.status).json(failure.body);
            throw error;
        }
    };
}
