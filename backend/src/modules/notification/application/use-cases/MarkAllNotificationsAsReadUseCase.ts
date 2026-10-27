import type { NotificationRepository } from "../../domain/repositories/NotificationRepository.js";

export class MarkAllNotificationsAsReadUseCase {
    constructor(private readonly notificationRepository: NotificationRepository) {}

    async execute(userId: string): Promise<void> {
        await this.notificationRepository.markAllAsRead(userId);
    }
}
