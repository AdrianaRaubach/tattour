import type { Request, Response } from "express";

import { InvalidCredentialsError, LoginUseCase } from "../../../application/use-cases/LoginUseCase.js";

export class LoginController {
    constructor(private readonly loginUseCase: LoginUseCase) {}

    handle = async (request: Request, response: Response): Promise<Response> => {
        const { email, password } = request.body;

        try {
            const { user, token, tattooStudioId, tattooArtistId } = await this.loginUseCase.execute({ email, password});
            return response.status(200).json({
                token,
                user: { id: user.id, email: user.email },
                tattooStudioId,
                tattooArtistId,
            });
        } catch (error) {
            if (error instanceof InvalidCredentialsError) {
                return response.status(401).json({ message: error.message });
            }
            throw error;
        }
    };
}