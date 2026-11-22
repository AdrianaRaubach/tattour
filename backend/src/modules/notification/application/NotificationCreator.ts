import type { EventBus } from "../../../shared/domain/events/EventBus.js";
import type { NewNotification } from "../domain/entities/Notification.js";
import type { NotificationRepository } from "../domain/repositories/NotificationRepository.js";

export class NotificationCreator {
    constructor(
        private readonly notificationRepository: NotificationRepository,
        private readonly eventBus: EventBus,
    ) {}

    async create(notifications: NewNotification[]): Promise<void> {
        const created = await this.notificationRepository.createMany(notifications);
        if (created.length === 0) return;

        await this.eventBus.publish("notification.created", { notifications: created });
    }

    async bump(notification: NewNotification): Promise<void> {
        const record = await this.notificationRepository.upsertUnread(notification);
        await this.eventBus.publish("notification.created", { notifications: [record] });
    }
}
