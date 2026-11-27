import type { IdentityThresholds } from "../domain/entities/Identity.js";

function numberFrom(env: NodeJS.ProcessEnv, name: string, fallback: number): number {
    const value = env[name];
    if (value === undefined || value.trim() === "") return fallback;

    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
}

export function loadIdentityThresholds(env: NodeJS.ProcessEnv = process.env): IdentityThresholds {
    return {
        faceMatch: numberFrom(env, "IDENTITY_FACE_MATCH_THRESHOLD", 0.5),
        sameFaceMatch: numberFrom(env, "IDENTITY_SAME_FACE_THRESHOLD", 0.35),
        minFaceBox: numberFrom(env, "IDENTITY_MIN_FACE_BOX", 120),
        frontalMaxYaw: numberFrom(env, "IDENTITY_FRONTAL_MAX_YAW", 15),
        turnMinYaw: numberFrom(env, "IDENTITY_TURN_MIN_YAW", 20),
        smileMin: numberFrom(env, "IDENTITY_SMILE_MIN", 0.6),
        antispoofMin: numberFrom(env, "IDENTITY_ANTISPOOF_MIN", 0),
        maxFailedAttempts: numberFrom(env, "IDENTITY_MAX_FAILED_ATTEMPTS", 5),
        attemptWindowHours: numberFrom(env, "IDENTITY_ATTEMPT_WINDOW_HOURS", 24),
        challengeTtlSeconds: numberFrom(env, "IDENTITY_CHALLENGE_TTL_SECONDS", 120),
    };
}
