import { randomInt } from "node:crypto";
import type { ChallengeAction, IdentityChallenge, IdentityThresholds } from "../../domain/entities/Identity.js";
import {
    IdentityAlreadyVerifiedError,
    IdentityUserNotFoundError,
    TooManyIdentityAttemptsError,
} from "../../domain/errors/IdentityErrors.js";
import type { IdentityAttemptRepository } from "../../domain/repositories/IdentityAttemptRepository.js";
import type { IdentityChallengeRepository } from "../../domain/repositories/IdentityChallengeRepository.js";
import type { IdentityRepository } from "../../domain/repositories/IdentityRepository.js";

const ACTIONS: ChallengeAction[] = ["TURN_HEAD", "SMILE"];

export class CreateIdentityChallengeUseCase {
    constructor(
        private readonly identityRepository: IdentityRepository,
        private readonly challengeRepository: IdentityChallengeRepository,
        private readonly attemptRepository: IdentityAttemptRepository,
        private readonly thresholds: IdentityThresholds,
    ) {}

    async execute(userId: string): Promise<IdentityChallenge> {
        const status = await this.identityRepository.findStatus(userId);
        if (!status) {
            throw new IdentityUserNotFoundError();
        }
        if (status.verified) {
            throw new IdentityAlreadyVerifiedError();
        }

        const windowStart = new Date(Date.now() - this.thresholds.attemptWindowHours * 3600 * 1000);
        const failed = await this.attemptRepository.countFailedSince(userId, windowStart);
        if (failed >= this.thresholds.maxFailedAttempts) {
            throw new TooManyIdentityAttemptsError();
        }

        const action = ACTIONS[randomInt(ACTIONS.length)];
        const expiresAt = new Date(Date.now() + this.thresholds.challengeTtlSeconds * 1000);

        return this.challengeRepository.create(userId, action, expiresAt);
    }
}
