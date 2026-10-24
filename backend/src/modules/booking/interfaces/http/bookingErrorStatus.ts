import { ForbiddenError } from "../../../../shared/errors/ForbiddenError.js";
import { TattooStudioNotFoundError } from "../../../tattoo-studio/domain/errors/TattooStudioNotFoundError.js";
import {
    BookingNotFoundError,
    DateUnavailableError,
    InvalidBookingError,
    InvalidBookingStatusChangeError,
} from "../../domain/errors/BookingErrors.js";

export function bookingErrorStatus(error: unknown): number | undefined {
    if (error instanceof InvalidBookingError) return 400;
    if (error instanceof ForbiddenError) return 403;
    if (error instanceof BookingNotFoundError || error instanceof TattooStudioNotFoundError) return 404;
    if (error instanceof DateUnavailableError || error instanceof InvalidBookingStatusChangeError) return 409;
    return undefined;
}
