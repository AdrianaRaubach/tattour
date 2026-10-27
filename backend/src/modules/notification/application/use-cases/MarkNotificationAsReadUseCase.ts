import { NotificationNotFoundError } from "../../domain/errors/NotificationErrors.js";
import type { NotificationRepository } from "../../domain/repositories/NotificationRepository.js";

export class MarkNotificationAsReadUseCase {
    constructor(private readonly notificationRepository: NotificationRepository) {}

    async execute(request: { notificationId: string; userId: string }): Promise<void> {
        const notification = await this.notificationRepository.findById(request.notificationId);
        if (!notification || notification.userId !== request.userId) {
            throw new NotificationNotFoundError();
        }

        await this.notificationRepository.markAsRead(notification.id);
    }
}
