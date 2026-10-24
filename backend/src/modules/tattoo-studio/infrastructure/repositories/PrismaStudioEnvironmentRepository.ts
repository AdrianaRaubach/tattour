import type { Prisma } from "@prisma/client";
import { prisma } from "../../../../shared/database/prisma.js";
import type { StudioEnvironment, StudioPhotoFile } from "../../domain/entities/StudioEnvironment.js";
import type { StudioEnvironmentRepository } from "../../domain/repositories/StudioEnvironmentRepository.js";

const include = {
    photos: { select: { id: true }, orderBy: { createdAt: "asc" } },
} satisfies Prisma.StudioEnvironmentInclude;

type EnvironmentRow = Prisma.StudioEnvironmentGetPayload<{ include: typeof include }>;

function toDomain(row: EnvironmentRow): StudioEnvironment {
    return {
        id: row.id,
        tattooStudioId: row.tattooStudioId,
        name: row.name,
        photos: row.photos.map((photo) => ({ id: photo.id, url: `/photos/${photo.id}` })),
        createdAt: row.createdAt,
    };
}

export class PrismaStudioEnvironmentRepository implements StudioEnvironmentRepository {
    async findByTattooStudioId(tattooStudioId: string): Promise<StudioEnvironment[]> {
        const rows = await prisma.studioEnvironment.findMany({
            where: { tattooStudioId },
            include,
            orderBy: { createdAt: "asc" },
        });
        return rows.map(toDomain);
    }

    async findById(id: string): Promise<StudioEnvironment | null> {
        const row = await prisma.studioEnvironment.findUnique({ where: { id }, include });
        return row ? toDomain(row) : null;
    }

    async create(tattooStudioId: string, name: string, photos: StudioPhotoFile[]): Promise<StudioEnvironment> {
        const row = await prisma.studioEnvironment.create({
            data: { tattooStudioId, name, photos: { create: photos } },
            include,
        });
        return toDomain(row);
    }

    async delete(id: string): Promise<void> {
        await prisma.studioEnvironment.delete({ where: { id } });
    }

    async addPhotos(environmentId: string, photos: StudioPhotoFile[]): Promise<StudioEnvironment> {
        const row = await prisma.studioEnvironment.update({
            where: { id: environmentId },
            data: { photos: { create: photos } },
            include,
        });
        return toDomain(row);
    }

    async findPhotoStudioId(photoId: string): Promise<string | null> {
        const row = await prisma.studioPhoto.findUnique({
            where: { id: photoId },
            select: { environment: { select: { tattooStudioId: true } } },
        });
        return row?.environment.tattooStudioId ?? null;
    }

    async deletePhoto(photoId: string): Promise<void> {
        await prisma.studioPhoto.delete({ where: { id: photoId } });
    }

    async findPhotoFile(photoId: string): Promise<StudioPhotoFile | null> {
        const row = await prisma.studioPhoto.findUnique({
            where: { id: photoId },
            select: { mimeType: true, data: true },
        });
        return row ? { mimeType: row.mimeType, data: Buffer.from(row.data) } : null;
    }

    async findCoverPhotoUrls(tattooStudioIds: string[]): Promise<Map<string, string>> {
        const rows = await prisma.studioEnvironment.findMany({
            where: { tattooStudioId: { in: tattooStudioIds }, photos: { some: {} } },
            select: { tattooStudioId: true, photos: { select: { id: true }, orderBy: { createdAt: "asc" }, take: 1 } },
            orderBy: { createdAt: "asc" },
        });

        const covers = new Map<string, string>();
        for (const row of rows) {
            if (!covers.has(row.tattooStudioId)) covers.set(row.tattooStudioId, `/photos/${row.photos[0].id}`);
        }
        return covers;
    }
}
