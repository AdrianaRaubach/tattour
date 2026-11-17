import { prisma } from "../../../../shared/database/prisma.js";
import type { ChallengeAction, IdentityChallenge } from "../../domain/entities/Identity.js";
import type { IdentityChallengeRepository } from "../../domain/repositories/IdentityChallengeRepository.js";

export class PrismaIdentityChallengeRepository implements IdentityChallengeRepository {
    async create(userId: string, action: ChallengeAction, expiresAt: Date): Promise<IdentityChallenge> {
        return prisma.identityChallenge.create({ data: { userId, action, expiresAt } });
    }

    async findById(id: string): Promise<IdentityChallenge | null> {
        return prisma.identityChallenge.findUnique({ where: { id } });
    }

    async markUsed(id: string, usedAt: Date): Promise<boolean> {
        const result = await prisma.identityChallenge.updateMany({ where: { id, usedAt: null }, data: { usedAt } });
        return result.count === 1;
    }
}
