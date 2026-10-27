import { NotificationNotFoundError } from "../../domain/errors/NotificationErrors.js";

export function notificationErrorStatus(error: unknown): number | undefined {
    if (error instanceof NotificationNotFoundError) return 404;
    return undefined;
}
