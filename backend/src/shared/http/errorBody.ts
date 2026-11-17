export type ErrorBody = { message: string; code?: string };

export function errorBody(error: unknown): ErrorBody {
    const message = (error as Error).message;
    const code = (error as { code?: unknown }).code;
    return typeof code === "string" ? { message, code } : { message };
}
