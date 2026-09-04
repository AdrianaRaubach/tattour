export interface TokenService {
    sign(payload: Record<string, unknown>): string;
    verify<T>(token: string): T;
}