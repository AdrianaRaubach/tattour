import type { EventBus } from "../../../shared/domain/events/EventBus.js";
import type { RealtimeNotifier } from "../domain/services/RealtimeNotifier.js";

export class RealtimeNotificationSubscriber {
    constructor(private readonly realtimeNotifier: RealtimeNotifier) {}

    register(eventBus: EventBus): void {
        eventBus.subscribe("notification.created", ({ notifications }) => {
            for (const notification of notifications) {
                this.realtimeNotifier.notifyUser(notification.userId, {
                    event: "notification.created",
                    notificationId: notification.id,
                    type: notification.type,
                    bookingId: notification.bookingId,
                });
            }
        });
    }
}
