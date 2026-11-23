import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { AppState } from "react-native";
import { websocketUrl, type ChatMessage, type NotificationType } from "@/services/api";
import { useAuth } from "@/hooks/use-auth";

const MAX_RECONNECT_DELAY_MS = 30000;
const CLOSE_UNAUTHORIZED = 4401;

export type RealtimeEvent =
    | { event: "ready" }
    | { event: "resumed" }
    | { event: "notification.created"; notificationId: string; type: NotificationType; bookingId: string }
    | { event: "chat.message"; message: ChatMessage };

type Listener = (event: RealtimeEvent) => void;

type RealtimeContextValue = {
    subscribe: (listener: Listener) => () => void;
};

const RealtimeContext = createContext<RealtimeContextValue | null>(null);

export function RealtimeProvider({ children }: { children: ReactNode }) {
    const { session } = useAuth();
    const token = session?.token;
    const listeners = useRef(new Set<Listener>());

    const emit = useCallback((event: RealtimeEvent) => {
        listeners.current.forEach((listener) => listener(event));
    }, []);

    const subscribe = useCallback((listener: Listener) => {
        listeners.current.add(listener);
        return () => {
            listeners.current.delete(listener);
        };
    }, []);

    useEffect(() => {
        if (!token) return;

        let socket: WebSocket | null = null;
        let retryTimer: ReturnType<typeof setTimeout> | null = null;
        let attempt = 0;
        let disposed = false;

        const connect = () => {
            if (disposed) return;

            const current = new WebSocket(websocketUrl());
            socket = current;

            current.onopen = () => current.send(JSON.stringify({ type: "auth", token }));

            current.onmessage = (message) => {
                try {
                    const parsed = JSON.parse(String(message.data)) as RealtimeEvent;
                    if (parsed.event === "ready") attempt = 0;
                    emit(parsed);
                } catch {
                    return;
                }
            };

            current.onerror = () => current.close();

            current.onclose = (closeEvent) => {
                if (socket === current) socket = null;
                if (disposed || closeEvent.code === CLOSE_UNAUTHORIZED) return;

                const delay = Math.min(1000 * 2 ** attempt, MAX_RECONNECT_DELAY_MS);
                attempt += 1;
                retryTimer = setTimeout(connect, delay);
            };
        };

        connect();

        const subscription = AppState.addEventListener("change", (appState) => {
            if (appState !== "active") return;

            if (socket) {
                emit({ event: "resumed" });
                return;
            }
            if (retryTimer) clearTimeout(retryTimer);
            attempt = 0;
            connect();
        });

        return () => {
            disposed = true;
            if (retryTimer) clearTimeout(retryTimer);
            subscription.remove();
            socket?.close();
        };
    }, [token, emit]);

    const value = useMemo(() => ({ subscribe }), [subscribe]);

    return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}

export function useRealtime(listener: Listener) {
    const context = useContext(RealtimeContext);
    if (!context) throw new Error("useRealtime precisa estar dentro de um RealtimeProvider");

    const latest = useRef(listener);
    latest.current = listener;

    const { subscribe } = context;
    useEffect(() => subscribe((event) => latest.current(event)), [subscribe]);
}
