import jwt from "jsonwebtoken";

import type { TokenService } from "../../domain/services/TokenService.js";

const JWT_SECRET = process.env.JWT_SECRET ?? "dev-secret-change-me";
const EXPIRES_IN = "7d";

export class JwtTokenService implements TokenService {
    sign(payload: Record<string, unknown>): string {
        return jwt.sign(payload, JWT_SECRET, { expiresIn: EXPIRES_IN});
    }

    verify<T>(token: string): T {
        return jwt.verify(token, JWT_SECRET) as T;
    }
}