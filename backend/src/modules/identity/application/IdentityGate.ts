import { IdentityNotVerifiedError } from "../domain/errors/IdentityErrors.js";
import type { IdentityRepository } from "../domain/repositories/IdentityRepository.js";

export class IdentityGate {
    constructor(private readonly identityRepository: IdentityRepository) {}

    async assertVerified(userId: string): Promise<void> {
        const status = await this.identityRepository.findStatus(userId);
        if (!status?.verified) {
            throw new IdentityNotVerifiedError();
        }
    }
}
