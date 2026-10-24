import { ForbiddenError } from "../../../../shared/errors/ForbiddenError.js";
import { TattooStudioNotFoundError } from "../../domain/errors/TattooStudioNotFoundError.js";
import {
    InvalidStudioPhotoError,
    StudioEnvironmentNotFoundError,
    StudioPhotoNotFoundError,
} from "../../domain/errors/StudioPhotoErrors.js";

export function studioPhotoErrorStatus(error: unknown): number | undefined {
    if (error instanceof InvalidStudioPhotoError) return 400;
    if (error instanceof ForbiddenError) return 403;
    if (
        error instanceof TattooStudioNotFoundError
        || error instanceof StudioEnvironmentNotFoundError
        || error instanceof StudioPhotoNotFoundError
    ) return 404;
    return undefined;
}
