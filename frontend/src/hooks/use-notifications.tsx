import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import { AppState } from "react-native";
import { api, ApiError, websocketUrl, type AppNotification, type ProfileRole } from "@/services/api";
import { useAuth } from "@/hooks/use-auth";

const MAX_RECONNECT_DELAY_MS = 30000;
const CLOSE_UNAUTHORIZED = 4401;

type NotificationsState = {
    items: AppNotification[];
    loading: boolean;
    error: string | null;
};

type NotificationsAction =
    | { type: "load/started"; silent: boolean }
    | { type: "load/succeeded"; items: AppNotification[] }
    | { type: "load/failed"; message: string }
    | { type: "marked-as-read"; id: string }
    | { type: "marked-all-as-read" }
    | { type: "cleared" };

const initialState: NotificationsState = { items: [], loading: false, error: null };

function notificationsReducer(state: NotificationsState, action: NotificationsAction): NotificationsState {
    switch (action.type) {
        case "load/started":
            return action.silent ? state : { ...state, loading: true };
        case "load/succeeded":
            return { items: action.items, loading: false, error: null };
        case "load/failed":
            return { ...state, loading: false, error: action.message };
        case "marked-as-read":
            return { ...state, items: state.items.map((item) => (item.id === action.id ? { ...item, read: true } : item)) };
        case "marked-all-as-read":
            return { ...state, items: state.items.map((item) => ({ ...item, read: true })) };
        case "cleared":
            return initialState;
    }
}

type NotificationsContextValue = {
    notifications: AppNotification[];
    unreadCount: number;
    loading: boolean;
    error: string | null;
    load: (options?: { silent?: boolean }) => Promise<void>;
    markAsRead: (id: string) => Promise<void>;
    markAllAsRead: () => Promise<void>;
};

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

export function NotificationsProvider({ children }: { children: ReactNode }) {
    const { session } = useAuth();
    const token = session?.token;
    const activeRole: ProfileRole = session?.activeProfile === "tattooStudio" ? "TATTOO_STUDIO" : "TATTOO_ARTIST";
    const [state, dispatch] = useReducer(notificationsReducer, initialState);

    const load = useCallback(async (options?: { silent?: boolean }) => {
        if (!token) return;
        dispatch({ type: "load/started", silent: options?.silent ?? false });
        try {
            dispatch({ type: "load/succeeded", items: await api.listNotifications(token) });
        } catch (error) {
            dispatch({ type: "load/failed", message: error instanceof ApiError ? error.message : "Erro de conexão." });
        }
    }, [token]);

    useEffect(() => {
        if (!token) {
            dispatch({ type: "cleared" });
            return;
        }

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
                    const { event } = JSON.parse(String(message.data));
                    if (event === "ready") attempt = 0;
                    if (event === "ready" || event === "notification.created") load({ silent: true });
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
                load({ silent: true });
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
    }, [token, load]);

    const markAsRead = useCallback(async (id: string) => {
        if (!token) return;
        dispatch({ type: "marked-as-read", id });
        try {
            await api.markNotificationAsRead(token, id);
        } catch {
            load({ silent: true });
        }
    }, [token, load]);

    const markAllAsRead = useCallback(async () => {
        if (!token) return;
        dispatch({ type: "marked-all-as-read" });
        try {
            await api.markAllNotificationsAsRead(token);
        } catch {
            load({ silent: true });
        }
    }, [token, load]);

    const notifications = useMemo(
        () => state.items.filter((item) => item.role === activeRole),
        [state.items, activeRole],
    );
    const unreadCount = useMemo(() => notifications.filter((item) => !item.read).length, [notifications]);

    const value = useMemo(
        () => ({ notifications, unreadCount, loading: state.loading, error: state.error, load, markAsRead, markAllAsRead }),
        [notifications, unreadCount, state.loading, state.error, load, markAsRead, markAllAsRead],
    );

    return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
    const context = useContext(NotificationsContext);
    if (!context) throw new Error("useNotifications precisa estar dentro de um NotificationsProvider");
    return context;
}
