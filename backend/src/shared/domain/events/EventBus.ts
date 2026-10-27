import type { DomainEvents } from "./DomainEvents.js";

export type EventHandler<K extends keyof DomainEvents> = (payload: DomainEvents[K]) => Promise<void> | void;

export interface EventBus {
    publish<K extends keyof DomainEvents>(event: K, payload: DomainEvents[K]): Promise<void>;
    subscribe<K extends keyof DomainEvents>(event: K, handler: EventHandler<K>): void;
}
