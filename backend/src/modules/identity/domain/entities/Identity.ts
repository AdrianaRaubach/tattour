export type ChallengeAction = "TURN_HEAD" | "SMILE";

export type IdentityAttemptStatus =
    | "APPROVED"
    | "NO_RECORD"
    | "CPF_NOT_REGULAR"
    | "DATA_MISMATCH"
    | "FACE_MISMATCH"
    | "NO_FACE"
    | "LIVENESS_FAILED"
    | "CPF_IN_USE";

export type IdentityChallenge = {
    id: string;
    userId: string;
    action: ChallengeAction;
    expiresAt: Date;
    usedAt: Date | null;
};

export type IdentityStatus = {
    verified: boolean;
    verifiedAt: Date | null;
    attemptsRemaining: number;
};

export type NewIdentityAttempt = {
    userId: string;
    status: IdentityAttemptStatus;
    similarity: number | null;
    action: ChallengeAction | null;
};

export type FaceAnalysis = {
    faceCount: number;
    boxSize: number;
    yawDegrees: number;
    smileScore: number;
    antispoofScore: number | null;
    livenessScore: number | null;
    embedding: number[];
};

export type CitizenCheck = {
    exists: boolean;
    regular: boolean;
    birthDateMatches: boolean;
};

export type IdentityThresholds = {
    faceMatch: number;
    sameFaceMatch: number;
    minFaceBox: number;
    frontalMaxYaw: number;
    turnMinYaw: number;
    smileMin: number;
    antispoofMin: number;
    maxFailedAttempts: number;
    attemptWindowHours: number;
    challengeTtlSeconds: number;
};
