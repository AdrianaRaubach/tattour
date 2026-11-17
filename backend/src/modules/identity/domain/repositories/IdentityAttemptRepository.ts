import type { NewIdentityAttempt } from "../entities/Identity.js";

export interface IdentityAttemptRepository {
    record(attempt: NewIdentityAttempt): Promise<void>;
    countFailedSince(userId: string, since: Date): Promise<number>;
}
