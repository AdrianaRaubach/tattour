import * as SecureStore from "expo-secure-store";

const SESSION_KEY = "tattour_session";

export type Session = { 
    token: string; 
    userId: string; 
    email: string;
    tattooStudioId: string | null;
    tattooArtistId: string | null;
};

export async function saveSession(session: Session): Promise<void> {
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
}

export async function getSession(): Promise<Session | null> {
    const raw = await SecureStore.getItemAsync(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
}

export async function clearSession(): Promise<void> {
    await SecureStore.deleteItemAsync(SESSION_KEY);
}