import { prisma } from "../../../../shared/database/prisma.js";
import type { NewIdentityAttempt } from "../../domain/entities/Identity.js";
import type { IdentityAttemptRepository } from "../../domain/repositories/IdentityAttemptRepository.js";

export class PrismaIdentityAttemptRepository implements IdentityAttemptRepository {
    async record(attempt: NewIdentityAttempt): Promise<void> {
        await prisma.identityVerificationAttempt.create({ data: attempt });
    }

    async countFailedSince(userId: string, since: Date): Promise<number> {
        return prisma.identityVerificationAttempt.count({
            where: { userId, createdAt: { gte: since }, status: { not: "APPROVED" } },
        });
    }
}
