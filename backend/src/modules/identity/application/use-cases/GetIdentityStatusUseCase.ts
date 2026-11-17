import type { IdentityStatus, IdentityThresholds } from "../../domain/entities/Identity.js";
import { IdentityUserNotFoundError } from "../../domain/errors/IdentityErrors.js";
import type { IdentityAttemptRepository } from "../../domain/repositories/IdentityAttemptRepository.js";
import type { IdentityRepository } from "../../domain/repositories/IdentityRepository.js";

export class GetIdentityStatusUseCase {
    constructor(
        private readonly identityRepository: IdentityRepository,
        private readonly attemptRepository: IdentityAttemptRepository,
        private readonly thresholds: IdentityThresholds,
    ) {}

    async execute(userId: string): Promise<IdentityStatus> {
        const status = await this.identityRepository.findStatus(userId);
        if (!status) {
            throw new IdentityUserNotFoundError();
        }

        const windowStart = new Date(Date.now() - this.thresholds.attemptWindowHours * 3600 * 1000);
        const failed = await this.attemptRepository.countFailedSince(userId, windowStart);

        return {
            verified: status.verified,
            verifiedAt: status.verifiedAt,
            attemptsRemaining: Math.max(0, this.thresholds.maxFailedAttempts - failed),
        };
    }
}
