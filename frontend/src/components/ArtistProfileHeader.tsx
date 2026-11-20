import React, { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from "react-native";
import { Text, TextInput } from "@/components/AppText";
import { useFocusEffect } from "expo-router";
import { Image } from "expo-image";
import { FontAwesome6 } from "@expo/vector-icons";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/Button";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { RatingBadge } from "@/components/RatingBadge";
import { api, ApiError, photoUrl, type ReviewSummary, type TattooArtistProfile } from "@/services/api";
import { pickProfilePhoto } from "@/utils/photos";

const MAX_BIOGRAPHY_LENGTH = 500;

const errorMessage = (error: unknown) => (error instanceof ApiError ? error.message : "Erro de conexão. Tente novamente.");

interface ArtistProfileHeaderProps {
    tattooArtistId: string;
    editable?: boolean;
    rating?: ReviewSummary | null;
}

export function ArtistProfileHeader({ tattooArtistId, editable = true, rating }: ArtistProfileHeaderProps) {
    const theme = useTheme();
    const { session } = useAuth();
    const [profile, setProfile] = useState<TattooArtistProfile | null>(null);
    const [uploading, setUploading] = useState(false);
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState("");
    const [saving, setSaving] = useState(false);

    useFocusEffect(useCallback(() => {
        setProfile(null);
        if (!session) return;

        api.getTattooArtistProfile(session.token, tattooArtistId)
            .then(setProfile)
            .catch(() => setProfile(null));
    }, [session?.token, tattooArtistId]));

    if (!profile || !session) return null;
    const token = session.token;

    async function changePhoto() {
        setUploading(true);
        try {
            const picked = await pickProfilePhoto();
            if (!picked) return;
            setProfile(await api.setTattooArtistProfilePhoto(token, tattooArtistId, { mimeType: picked.mimeType, base64: picked.base64 }));
        } catch (error) {
            Alert.alert("Não foi possível atualizar a foto", errorMessage(error));
        } finally {
            setUploading(false);
        }
    }

    function removePhoto() {
        if (!profile?.profilePhotoUrl) return;
        Alert.alert("Remover foto de perfil", "Sua foto de perfil será removida.", [
            { text: "Voltar", style: "cancel" },
            {
                text: "Remover",
                style: "destructive",
                onPress: async () => {
                    try {
                        await api.deleteTattooArtistProfilePhoto(token, tattooArtistId);
                        setProfile((current) => (current ? { ...current, profilePhotoUrl: null } : current));
                    } catch (error) {
                        Alert.alert("Não foi possível remover a foto", errorMessage(error));
                    }
                },
            },
        ]);
    }

    function startEditing() {
        setDraft(profile?.biography ?? "");
        setEditing(true);
    }

    async function saveBiography() {
        setSaving(true);
        try {
            setProfile(await api.updateTattooArtistBiography(token, tattooArtistId, draft));
            setEditing(false);
        } catch (error) {
            Alert.alert("Não foi possível salvar a biografia", errorMessage(error));
        } finally {
            setSaving(false);
        }
    }

    return (
        <View style={styles.container}>
            {rating && (
                <View style={styles.rating}>
                    <RatingBadge rating={rating} />
                </View>
            )}
            <View style={styles.photoWrapper}>
                <Pressable
                    onPress={changePhoto}
                    onLongPress={removePhoto}
                    disabled={!editable || uploading}
                    style={[styles.photo, { backgroundColor: theme.backgroundInput }]}
                    accessibilityLabel="Foto de perfil"
                >
                    {profile.profilePhotoUrl ? (
                        <Image source={{ uri: photoUrl(profile.profilePhotoUrl) }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
                    ) : (
                        <FontAwesome6 name="camera" size={36} color={theme.backgroundElement} />
                    )}
                    {uploading && (
                        <View style={[StyleSheet.absoluteFill, styles.overlay]}>
                            <ActivityIndicator color="#ffffff" />
                        </View>
                    )}
                </Pressable>
                {editable && (
                    <Pressable
                        onPress={changePhoto}
                        disabled={uploading}
                        style={[styles.badge, { backgroundColor: theme.backgroundElement }]}
                        accessibilityLabel="Trocar foto de perfil"
                        hitSlop={8}
                    >
                        <FontAwesome6 name="pen" size={12} color="#ffffff" />
                    </Pressable>
                )}
            </View>

            <Text style={[styles.name, { color: theme.backgroundElement }]}>{profile.name}</Text>
            <Text style={{ color: theme.textSecondary }}>Tatuador</Text>
            {profile.identityVerified && <VerifiedBadge />}

            {editable && editing ? (
                <View style={styles.editor}>
                    <TextInput
                        value={draft}
                        onChangeText={setDraft}
                        multiline
                        maxLength={MAX_BIOGRAPHY_LENGTH}
                        placeholder="Conte um pouco sobre você"
                        placeholderTextColor={theme.placeholder}
                        style={[styles.input, { backgroundColor: theme.backgroundInput, color: theme.textInput }]}
                        autoFocus
                    />
                    <Text style={[styles.counter, { color: theme.textSecondary }]}>{draft.length}/{MAX_BIOGRAPHY_LENGTH}</Text>
                    <Button label={saving ? "Salvando..." : "Salvar biografia"} onPress={saveBiography} disabled={saving} />
                    <Pressable onPress={() => setEditing(false)} disabled={saving} hitSlop={8}>
                        <Text style={[styles.link, { color: theme.textSecondary }]}>Cancelar</Text>
                    </Pressable>
                </View>
            ) : editable ? (
                <Pressable onPress={startEditing} style={styles.biography} accessibilityLabel="Editar biografia">
                    <Text style={[styles.biographyText, { color: profile.biography ? theme.text : theme.placeholder }]}>
                        {profile.biography || "Adicione uma biografia"}
                    </Text>
                    <FontAwesome6 name="pen" size={12} color={theme.backgroundElement} />
                </Pressable>
            ) : profile.biography !== "" && (
                <View style={styles.biography}>
                    <Text style={[styles.biographyText, { color: theme.text }]}>{profile.biography}</Text>
                </View>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: { paddingHorizontal: 24, paddingTop: 24, alignItems: "center", gap: 4 },
    rating: { position: "absolute", top: 16, right: 20 },
    photoWrapper: { width: 150, height: 150 },
    photo: { width: 150, height: 150, borderRadius: 75, alignItems: "center", justifyContent: "center", overflow: "hidden" },
    overlay: { backgroundColor: "rgba(0,0,0,0.35)", alignItems: "center", justifyContent: "center" },
    badge: { position: "absolute", right: 4, bottom: 4, width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
    name: { fontSize: 18, fontWeight: "600", marginTop: 12 },
    biography: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginTop: 10, paddingHorizontal: 12 },
    biographyText: { flexShrink: 1, textAlign: "center", lineHeight: 20 },
    editor: { alignSelf: "stretch", gap: 8, marginTop: 10 },
    input: { minHeight: 110, borderWidth: 2, borderColor: "#A4ABB8", borderRadius: 15, padding: 15, textAlignVertical: "top" },
    counter: { alignSelf: "flex-end", fontSize: 12 },
    link: { fontWeight: "600", textAlign: "center" },
})
