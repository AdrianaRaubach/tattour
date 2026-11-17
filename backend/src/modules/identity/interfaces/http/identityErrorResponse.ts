import {
    IdentityError,
    IdentityUserNotFoundError,
    type IdentityErrorCode,
} from "../../domain/errors/IdentityErrors.js";

export type IdentityErrorResponse = {
    status: number;
    body: { message: string; code?: string };
};

const STATUS_BY_CODE: Record<IdentityErrorCode, number> = {
    IDENTITY_NOT_VERIFIED: 403,
    ALREADY_VERIFIED: 409,
    INVALID_DATA: 400,
    CHALLENGE_INVALID: 400,
    TOO_MANY_ATTEMPTS: 429,
    ANALYSIS_UNAVAILABLE: 503,
    CPF_IN_USE: 409,
    NO_RECORD: 422,
    CPF_NOT_REGULAR: 422,
    DATA_MISMATCH: 422,
    FACE_MISMATCH: 422,
    NO_FACE: 422,
    LIVENESS_FAILED: 422,
};

export function identityErrorResponse(error: unknown): IdentityErrorResponse | null {
    if (error instanceof IdentityError) {
        return { status: STATUS_BY_CODE[error.code], body: { message: error.message, code: error.code } };
    }
    if (error instanceof IdentityUserNotFoundError) {
        return { status: 404, body: { message: error.message } };
    }
    return null;
}
