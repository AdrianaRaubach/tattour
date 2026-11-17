import { Prisma } from "@prisma/client";
import { prisma } from "../../../../shared/database/prisma.js";
import type { IdentityAccountStatus, IdentityRepository } from "../../domain/repositories/IdentityRepository.js";

export class PrismaIdentityRepository implements IdentityRepository {
    async findStatus(userId: string): Promise<IdentityAccountStatus | null> {
        const row = await prisma.user.findUnique({
            where: { id: userId },
            select: { identityVerified: true, identityVerifiedAt: true },
        });
        return row ? { verified: row.identityVerified, verifiedAt: row.identityVerifiedAt } : null;
    }

    async findUserIdByVerifiedCpf(cpf: string): Promise<string | null> {
        const row = await prisma.user.findUnique({ where: { verifiedCpf: cpf }, select: { id: true } });
        return row?.id ?? null;
    }

    async markVerified(userId: string, cpf: string, verifiedAt: Date): Promise<boolean> {
        try {
            await prisma.user.update({
                where: { id: userId },
                data: { identityVerified: true, identityVerifiedAt: verifiedAt, verifiedCpf: cpf },
            });
            return true;
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
                return false;
            }
            throw error;
        }
    }
}
