import { prisma } from "../../../../shared/database/prisma.js";
import type { FavoriteStudioRepository } from "../../domain/repositories/FavoriteStudioRepository.js";

export class PrismaFavoriteStudioRepository implements FavoriteStudioRepository {
    async add(tattooArtistId: string, tattooStudioId: string): Promise<void> {
        await prisma.favoriteStudio.upsert({
            where: { tattooArtistId_tattooStudioId: { tattooArtistId, tattooStudioId } },
            create: { tattooArtistId, tattooStudioId },
            update: {},
        });
    }

    async remove(tattooArtistId: string, tattooStudioId: string): Promise<void> {
        await prisma.favoriteStudio.deleteMany({ where: { tattooArtistId, tattooStudioId } });
    }

    async findStudioIds(tattooArtistId: string): Promise<string[]> {
        const rows = await prisma.favoriteStudio.findMany({
            where: { tattooArtistId },
            select: { tattooStudioId: true },
            orderBy: { createdAt: "desc" },
        });
        return rows.map((row) => row.tattooStudioId);
    }
}
