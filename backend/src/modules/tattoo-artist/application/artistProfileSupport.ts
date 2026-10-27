import { z } from "zod";
import { ForbiddenError } from "../../../shared/errors/ForbiddenError.js";
import type { ArtistPhotoFile } from "../domain/entities/TattooArtistProfile.js";
import { InvalidArtistPhotoError, InvalidArtistProfileDataError } from "../domain/errors/ArtistPhotoErrors.js";
import type { TattooArtistRepository } from "../domain/repositories/TattooArtistRepository.js";

const MAX_PHOTOS_PER_REQUEST = 10;
const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
const MAX_BIOGRAPHY_LENGTH = 500;
const MAX_PORTFOLIO_DESCRIPTION_LENGTH = 1000;

const photoSchema = z.object({
    mimeType: z.enum(["image/jpeg", "image/png", "image/webp"], { message: "Envie fotos em JPEG, PNG ou WEBP" }),
    base64: z.string().min(1, "Foto vazia"),
});

const photosSchema = z.array(photoSchema)
    .min(1, "Selecione pelo menos uma foto")
    .max(MAX_PHOTOS_PER_REQUEST, `Envie no máximo ${MAX_PHOTOS_PER_REQUEST} fotos por vez`);

function toFile(photo: z.infer<typeof photoSchema>): ArtistPhotoFile {
    const data = Buffer.from(photo.base64, "base64");
    if (data.length === 0) {
        throw new InvalidArtistPhotoError("Foto inválida");
    }
    if (data.length > MAX_PHOTO_BYTES) {
        throw new InvalidArtistPhotoError("Cada foto pode ter no máximo 3 MB");
    }
    return { mimeType: photo.mimeType, data };
}

export function parsePhoto(input: unknown): ArtistPhotoFile {
    const result = photoSchema.safeParse(input);
    if (!result.success) {
        throw new InvalidArtistPhotoError(result.error.issues[0].message);
    }
    return toFile(result.data);
}

export function parsePhotos(input: unknown): ArtistPhotoFile[] {
    const result = photosSchema.safeParse(input);
    if (!result.success) {
        throw new InvalidArtistPhotoError(result.error.issues[0].message);
    }
    return result.data.map(toFile);
}

export function parseBiography(input: unknown): string {
    return parseText(input, "A biografia", MAX_BIOGRAPHY_LENGTH);
}

export function parsePortfolioDescription(input: unknown): string {
    return parseText(input, "A descrição do portfólio", MAX_PORTFOLIO_DESCRIPTION_LENGTH);
}

function parseText(input: unknown, label: string, maxLength: number): string {
    if (typeof input !== "string") {
        throw new InvalidArtistProfileDataError(`${label} deve ser um texto`);
    }
    const text = input.trim();
    if (text.length > maxLength) {
        throw new InvalidArtistProfileDataError(`${label} pode ter no máximo ${maxLength} caracteres`);
    }
    return text;
}

export async function assertArtistOwner(
    tattooArtistRepository: TattooArtistRepository,
    userId: string,
    tattooArtistId: string
): Promise<void> {
    const artist = await tattooArtistRepository.findByUserId(userId);
    if (!artist || artist.deletedAt || artist.id !== tattooArtistId) {
        throw new ForbiddenError("Só o próprio tatuador pode alterar o seu perfil");
    }
}
