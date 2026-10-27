import { ForbiddenError } from "../../../../shared/errors/ForbiddenError.js";
import {
    ArtistPhotoNotFoundError,
    InvalidArtistPhotoError,
    InvalidArtistProfileDataError,
} from "../../domain/errors/ArtistPhotoErrors.js";
import { TattooArtistNotFoundError } from "../../domain/errors/TattooArtistNotFoundError.js";

export function artistProfileErrorStatus(error: unknown): number | undefined {
    if (error instanceof InvalidArtistPhotoError || error instanceof InvalidArtistProfileDataError) return 400;
    if (error instanceof ForbiddenError) return 403;
    if (error instanceof TattooArtistNotFoundError || error instanceof ArtistPhotoNotFoundError) return 404;
    return undefined;
}
