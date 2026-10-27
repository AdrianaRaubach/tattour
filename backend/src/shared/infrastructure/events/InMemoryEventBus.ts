import type { DomainEvents } from "../../domain/events/DomainEvents.js";
import type { EventBus, EventHandler } from "../../domain/events/EventBus.js";

export class InMemoryEventBus implements EventBus {
    private readonly handlers = new Map<keyof DomainEvents, EventHandler<keyof DomainEvents>[]>();

    subscribe<K extends keyof DomainEvents>(event: K, handler: EventHandler<K>): void {
        const current = this.handlers.get(event) ?? [];
        this.handlers.set(event, [...current, handler as EventHandler<keyof DomainEvents>]);
    }

    async publish<K extends keyof DomainEvents>(event: K, payload: DomainEvents[K]): Promise<void> {
        const handlers = this.handlers.get(event) ?? [];
        const results = await Promise.allSettled(handlers.map((handler) => handler(payload)));

        for (const result of results) {
            if (result.status === "rejected") console.error(result.reason);
        }
    }
}
