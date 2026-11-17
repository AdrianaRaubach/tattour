export type IdentityErrorCode =
    | "IDENTITY_NOT_VERIFIED"
    | "ALREADY_VERIFIED"
    | "INVALID_DATA"
    | "CHALLENGE_INVALID"
    | "TOO_MANY_ATTEMPTS"
    | "NO_RECORD"
    | "CPF_NOT_REGULAR"
    | "DATA_MISMATCH"
    | "FACE_MISMATCH"
    | "NO_FACE"
    | "LIVENESS_FAILED"
    | "CPF_IN_USE"
    | "ANALYSIS_UNAVAILABLE";

export class IdentityError extends Error {
    constructor(public readonly code: IdentityErrorCode, message: string) {
        super(message);
    }
}

export class IdentityNotVerifiedError extends IdentityError {
    constructor() {
        super("IDENTITY_NOT_VERIFIED", "Verifique sua identidade para continuar");
    }
}

export class IdentityAlreadyVerifiedError extends IdentityError {
    constructor() {
        super("ALREADY_VERIFIED", "Sua identidade já foi verificada");
    }
}

export class InvalidIdentityDataError extends IdentityError {
    constructor(message: string) {
        super("INVALID_DATA", message);
    }
}

export class InvalidIdentityChallengeError extends IdentityError {
    constructor() {
        super("CHALLENGE_INVALID", "O desafio expirou ou já foi usado. Comece a verificação novamente");
    }
}

export class TooManyIdentityAttemptsError extends IdentityError {
    constructor() {
        super("TOO_MANY_ATTEMPTS", "Você atingiu o limite de tentativas. Tente novamente mais tarde");
    }
}

export class IdentityVerificationFailedError extends IdentityError {}

export class FaceAnalysisUnavailableError extends IdentityError {
    constructor() {
        super("ANALYSIS_UNAVAILABLE", "Não foi possível analisar as fotos agora. Tente novamente em instantes");
    }
}

export class IdentityUserNotFoundError extends Error {
    constructor() {
        super("Usuário não encontrado");
    }
}
