import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import { api, type IdentityStatus } from "@/services/api";
import { useAuth } from "@/hooks/use-auth";

type IdentityState = {
    status: IdentityStatus | null;
    loading: boolean;
};

type IdentityAction =
    | { type: "load/started" }
    | { type: "load/succeeded"; status: IdentityStatus }
    | { type: "load/failed" }
    | { type: "verified"; verifiedAt: string }
    | { type: "cleared" };

const initialState: IdentityState = { status: null, loading: false };

function identityReducer(state: IdentityState, action: IdentityAction): IdentityState {
    switch (action.type) {
        case "load/started":
            return { ...state, loading: true };
        case "load/succeeded":
            return { status: action.status, loading: false };
        case "load/failed":
            return { ...state, loading: false };
        case "verified":
            return {
                status: { verified: true, verifiedAt: action.verifiedAt, attemptsRemaining: state.status?.attemptsRemaining ?? 0 },
                loading: false,
            };
        case "cleared":
            return initialState;
    }
}

type IdentityContextValue = {
    status: IdentityStatus | null;
    verified: boolean;
    loading: boolean;
    refresh: () => Promise<void>;
    markVerified: (verifiedAt: string) => void;
};

const IdentityContext = createContext<IdentityContextValue | null>(null);

export function IdentityProvider({ children }: { children: ReactNode }) {
    const { session } = useAuth();
    const token = session?.token;
    const [state, dispatch] = useReducer(identityReducer, initialState);

    const refresh = useCallback(async () => {
        if (!token) return;
        dispatch({ type: "load/started" });
        try {
            dispatch({ type: "load/succeeded", status: await api.getIdentityStatus(token) });
        } catch {
            dispatch({ type: "load/failed" });
        }
    }, [token]);

    useEffect(() => {
        if (!token) {
            dispatch({ type: "cleared" });
            return;
        }
        refresh();
    }, [token, refresh]);

    const markVerified = useCallback((verifiedAt: string) => dispatch({ type: "verified", verifiedAt }), []);

    const value = useMemo(
        () => ({ status: state.status, verified: state.status?.verified ?? false, loading: state.loading, refresh, markVerified }),
        [state.status, state.loading, refresh, markVerified],
    );

    return <IdentityContext.Provider value={value}>{children}</IdentityContext.Provider>;
}

export function useIdentity() {
    const context = useContext(IdentityContext);
    if (!context) throw new Error("useIdentity precisa estar dentro de um IdentityProvider");
    return context;
}
