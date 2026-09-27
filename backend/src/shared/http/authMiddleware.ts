import type { NextFunction, Request, Response } from "express";
import type { TokenService } from "../../modules/users/domain/services/TokenService.js";

export const createAuthMiddleware = (tokenService: TokenService) => {
    return (request: Request, response: Response, next: NextFunction) => {
        const authHeader = request.headers.authorization;
        if(!authHeader?.startsWith("Bearer ")) {
            return response.status(401).json({ message: "É necessário estar autenticado para esta ação." })
        }

        const token = authHeader.slice("Bearer ".length);

        try {
            const payload = tokenService.verify<{ userId: string }>(token);
            request.userId = payload.userId;
            next();
        } catch (error) {
            return response.status(401).json({ message: "Token inválido ou expirado."})
        }
    };
};