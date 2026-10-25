import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getSession, saveSession, clearSession, defaultProfile, type Session, type ProfileKind } from "@/services/session"

type AuthContextValue = {
    session: Session | null;
    isLoading: boolean;
    login: (session: Omit<Session, "activeProfile">) => Promise<void>;
    logout: () => Promise<void>;
    switchProfile: (kind: ProfileKind) => Promise<boolean>;
    addProfile: (kind: ProfileKind, id: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const PROFILE_ID_KEY = { tattooArtist: "tattooArtistId", tattooStudio: "tattooStudioId" } as const;

export function AuthProvider({ children }: { children: ReactNode}) {
    const [stored, setStored] = useState<Session | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    useEffect(() => {
        getSession().then((s) => {
        setStored(s)
        setIsLoading(false);
        });
    }, [])

    // Quem consome a sessão só enxerga o id do perfil ativo, então as telas
    // continuam decidindo o papel por tattooStudioId / tattooArtistId.
    const session = useMemo<Session | null>(() => {
        if (!stored) return null;
        return {
            ...stored,
            tattooStudioId: stored.activeProfile === "tattooStudio" ? stored.tattooStudioId : null,
            tattooArtistId: stored.activeProfile === "tattooArtist" ? stored.tattooArtistId : null,
        };
    }, [stored]);

    async function persist(next: Session) {
        await saveSession(next);
        setStored(next);
    }

    async function login(newSession: Omit<Session, "activeProfile">) {
        await persist({ ...newSession, activeProfile: defaultProfile(newSession) });
    }
    async function logout() {
        await clearSession();
        setStored(null);
    }
    async function switchProfile(kind: ProfileKind): Promise<boolean> {
        if (!stored || !stored[PROFILE_ID_KEY[kind]]) return false;
        await persist({ ...stored, activeProfile: kind });
        return true;
    }
    async function addProfile(kind: ProfileKind, id: string) {
        if (!stored) return;
        await persist({ ...stored, [PROFILE_ID_KEY[kind]]: id, activeProfile: kind });
    }

    return (
        <AuthContext.Provider value={{ session, isLoading, login, logout, switchProfile, addProfile }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth precisa estar dentro de um AuthProvider")
    return context
}
