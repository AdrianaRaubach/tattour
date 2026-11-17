import type { ChallengeAction, IdentityChallenge } from "../entities/Identity.js";

export interface IdentityChallengeRepository {
    create(userId: string, action: ChallengeAction, expiresAt: Date): Promise<IdentityChallenge>;
    findById(id: string): Promise<IdentityChallenge | null>;
    markUsed(id: string, usedAt: Date): Promise<boolean>;
}
