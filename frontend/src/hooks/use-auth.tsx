import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getSession, saveSession, clearSession, type Session } from "@/services/session"

type AuthContextValue = {
    session: Session | null;
    isLoading: boolean;
    login: (session: Session) => Promise<void>;
    logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode}) {
    const [session, setSession] = useState<Session | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    useEffect(() => {
        getSession().then((s) => {
        setSession(s)
        setIsLoading(false);
        });
    }, [])

    async function login(newSession: Session) {
        await saveSession(newSession);
        setSession(newSession);
    }
    async function logout() {
        await clearSession();
        setSession(null);
    }

    return (
        <AuthContext.Provider value={{ session, isLoading, login, logout}}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth precisa estar dentro de um AuthProvider")
    return context
}
