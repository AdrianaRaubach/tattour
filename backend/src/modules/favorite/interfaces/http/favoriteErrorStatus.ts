import { ForbiddenError } from "../../../../shared/errors/ForbiddenError.js";
import { TattooStudioNotFoundError } from "../../../tattoo-studio/domain/errors/TattooStudioNotFoundError.js";

export function favoriteErrorStatus(error: unknown): number | undefined {
    if (error instanceof ForbiddenError) return 403;
    if (error instanceof TattooStudioNotFoundError) return 404;
    return undefined;
}
