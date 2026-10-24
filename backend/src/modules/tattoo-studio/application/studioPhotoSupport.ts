import { z } from "zod";
import { ForbiddenError } from "../../../shared/errors/ForbiddenError.js";
import type { StudioPhotoFile } from "../domain/entities/StudioEnvironment.js";
import { InvalidStudioPhotoError } from "../domain/errors/StudioPhotoErrors.js";
import type { TattooStudioRepository } from "../domain/repositories/TattooStudioRepository.js";

const MAX_PHOTOS_PER_REQUEST = 10;
const MAX_PHOTO_BYTES = 3 * 1024 * 1024;

const photosSchema = z.array(
    z.object({
        mimeType: z.enum(["image/jpeg", "image/png", "image/webp"], { message: "Envie fotos em JPEG, PNG ou WEBP" }),
        base64: z.string().min(1, "Foto vazia"),
    })
)
    .min(1, "Selecione pelo menos uma foto")
    .max(MAX_PHOTOS_PER_REQUEST, `Envie no máximo ${MAX_PHOTOS_PER_REQUEST} fotos por vez`);

export function parsePhotos(input: unknown): StudioPhotoFile[] {
    const result = photosSchema.safeParse(input);
    if (!result.success) {
        throw new InvalidStudioPhotoError(result.error.issues[0].message);
    }

    return result.data.map((photo) => {
        const data = Buffer.from(photo.base64, "base64");
        if (data.length === 0) {
            throw new InvalidStudioPhotoError("Foto inválida");
        }
        if (data.length > MAX_PHOTO_BYTES) {
            throw new InvalidStudioPhotoError("Cada foto pode ter no máximo 3 MB");
        }
        return { mimeType: photo.mimeType, data };
    });
}

export async function assertStudioOwner(
    tattooStudioRepository: TattooStudioRepository,
    userId: string,
    tattooStudioId: string
): Promise<void> {
    const studio = await tattooStudioRepository.findByUserId(userId);
    if (!studio || studio.deletedAt || studio.id !== tattooStudioId) {
        throw new ForbiddenError("Só o próprio estúdio pode alterar suas fotos");
    }
}
