import * as SecureStore from "expo-secure-store";

const SESSION_KEY = "tattour_session";

export type ProfileKind = "tattooArtist" | "tattooStudio";

export type Session = {
    token: string;
    userId: string;
    email: string;
    tattooStudioId: string | null;
    tattooArtistId: string | null;
    activeProfile: ProfileKind;
};

export function defaultProfile({ tattooStudioId }: Pick<Session, "tattooStudioId">): ProfileKind {
    return tattooStudioId ? "tattooStudio" : "tattooArtist";
}

export async function saveSession(session: Session): Promise<void> {
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
}

export async function getSession(): Promise<Session | null> {
    const raw = await SecureStore.getItemAsync(SESSION_KEY);
    if (!raw) return null;

    const stored = JSON.parse(raw);
    return { ...stored, activeProfile: stored.activeProfile ?? defaultProfile(stored) };
}

export async function clearSession(): Promise<void> {
    await SecureStore.deleteItemAsync(SESSION_KEY);
}
