import { ForbiddenError } from "../../../../shared/errors/ForbiddenError.js";
import { IdentityNotVerifiedError } from "../../../identity/domain/errors/IdentityErrors.js";
import { TattooStudioNotFoundError } from "../../../tattoo-studio/domain/errors/TattooStudioNotFoundError.js";
import {
    BookingNotFoundError,
    DateUnavailableError,
    InvalidBookingError,
    InvalidBookingStatusChangeError,
    InvalidReviewError,
    ReviewAlreadySubmittedError,
    ReviewNotAvailableError,
} from "../../domain/errors/BookingErrors.js";

export function bookingErrorStatus(error: unknown): number | undefined {
    if (error instanceof InvalidBookingError || error instanceof InvalidReviewError) return 400;
    if (error instanceof ForbiddenError || error instanceof IdentityNotVerifiedError) return 403;
    if (error instanceof BookingNotFoundError || error instanceof TattooStudioNotFoundError) return 404;
    if (
        error instanceof DateUnavailableError
        || error instanceof InvalidBookingStatusChangeError
        || error instanceof ReviewNotAvailableError
        || error instanceof ReviewAlreadySubmittedError
    ) return 409;
    return undefined;
}
