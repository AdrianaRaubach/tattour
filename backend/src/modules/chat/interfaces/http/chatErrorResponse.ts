import type { Response } from "express";
import { ForbiddenError } from "../../../../shared/errors/ForbiddenError.js";
import { errorBody } from "../../../../shared/http/errorBody.js";
import { BookingNotFoundError } from "../../../booking/domain/errors/BookingErrors.js";
import { ChatClosedError, ChatError, TooManyChatMessagesError } from "../../domain/errors/ChatErrors.js";

function chatErrorStatus(error: unknown): number | undefined {
    if (error instanceof TooManyChatMessagesError) return 429;
    if (error instanceof ChatClosedError) return 409;
    if (error instanceof ChatError) return 400;
    if (error instanceof ForbiddenError) return 403;
    if (error instanceof BookingNotFoundError) return 404;
    return undefined;
}

export function chatErrorResponse(error: unknown, response: Response): Response | undefined {
    const status = chatErrorStatus(error);
    if (!status) return undefined;
    return response.status(status).json(errorBody(error));
}
