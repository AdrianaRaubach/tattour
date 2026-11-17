import { prisma } from "../../../../shared/database/prisma.js";
import type {
    ArtistPhotoFile,
    TattooArtistPortfolio,
    TattooArtistProfile,
} from "../../domain/entities/TattooArtistProfile.js";
import type { TattooArtistProfileRepository } from "../../domain/repositories/TattooArtistProfileRepository.js";

export class PrismaTattooArtistProfileRepository implements TattooArtistProfileRepository {
    async findProfile(tattooArtistId: string): Promise<Omit<TattooArtistProfile, "id" | "name"> | null> {
        const row = await prisma.tattooArtist.findFirst({
            where: { id: tattooArtistId, deletedAt: null },
            select: {
                biography: true,
                profilePhoto: { select: { updatedAt: true } },
                user: { select: { identityVerified: true } },
            },
        });
        if (!row) return null;

        return {
            biography: row.biography,
            identityVerified: row.user.identityVerified,
            // o parâmetro v muda quando a foto é trocada, assim o cache do app não mostra a antiga
            profilePhotoUrl: row.profilePhoto
                ? `/tattoo-artist/${tattooArtistId}/profile-photo?v=${row.profilePhoto.updatedAt.getTime()}`
                : null,
        };
    }

    async updateBiography(tattooArtistId: string, biography: string): Promise<void> {
        await prisma.tattooArtist.update({ where: { id: tattooArtistId }, data: { biography } });
    }

    async setProfilePhoto(tattooArtistId: string, photo: ArtistPhotoFile): Promise<void> {
        await prisma.tattooArtistProfilePhoto.upsert({
            where: { tattooArtistId },
            create: { tattooArtistId, mimeType: photo.mimeType, data: photo.data },
            update: { mimeType: photo.mimeType, data: photo.data, updatedAt: new Date() },
        });
    }

    async deleteProfilePhoto(tattooArtistId: string): Promise<void> {
        await prisma.tattooArtistProfilePhoto.deleteMany({ where: { tattooArtistId } });
    }

    async findProfilePhotoFile(tattooArtistId: string): Promise<ArtistPhotoFile | null> {
        const row = await prisma.tattooArtistProfilePhoto.findFirst({
            where: { tattooArtistId, tattooArtist: { deletedAt: null } },
            select: { mimeType: true, data: true },
        });
        return row ? { mimeType: row.mimeType, data: Buffer.from(row.data) } : null;
    }

    async findPortfolio(tattooArtistId: string): Promise<TattooArtistPortfolio> {
        const [artist, photos] = await Promise.all([
            prisma.tattooArtist.findUnique({ where: { id: tattooArtistId }, select: { portfolioDescription: true } }),
            prisma.portfolioPhoto.findMany({
                where: { tattooArtistId },
                select: { id: true },
                orderBy: { createdAt: "asc" },
            }),
        ]);

        return {
            tattooArtistId,
            description: artist?.portfolioDescription ?? "",
            photos: photos.map((photo) => ({ id: photo.id, url: `/portfolio-photos/${photo.id}` })),
        };
    }

    async updatePortfolioDescription(tattooArtistId: string, description: string): Promise<void> {
        await prisma.tattooArtist.update({ where: { id: tattooArtistId }, data: { portfolioDescription: description } });
    }

    async addPortfolioPhotos(tattooArtistId: string, photos: ArtistPhotoFile[]): Promise<void> {
        await prisma.portfolioPhoto.createMany({
            data: photos.map((photo) => ({ tattooArtistId, mimeType: photo.mimeType, data: photo.data })),
        });
    }

    async findPortfolioPhotoOwnerId(photoId: string): Promise<string | null> {
        const row = await prisma.portfolioPhoto.findUnique({ where: { id: photoId }, select: { tattooArtistId: true } });
        return row?.tattooArtistId ?? null;
    }

    async deletePortfolioPhoto(photoId: string): Promise<void> {
        await prisma.portfolioPhoto.delete({ where: { id: photoId } });
    }

    async findPortfolioPhotoFile(photoId: string): Promise<ArtistPhotoFile | null> {
        const row = await prisma.portfolioPhoto.findFirst({
            where: { id: photoId, tattooArtist: { deletedAt: null } },
            select: { mimeType: true, data: true },
        });
        return row ? { mimeType: row.mimeType, data: Buffer.from(row.data) } : null;
    }
}
