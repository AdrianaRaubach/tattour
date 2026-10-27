import React, { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from "react-native";
import { Text, TextInput } from "@/components/AppText";
import { useFocusEffect } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/Button";
import { PhotoGrid } from "@/components/PhotoGrid";
import { api, ApiError, photoUrl, type TattooArtistPortfolio } from "@/services/api";
import { pickPhotos } from "@/utils/photos";

const MAX_DESCRIPTION_LENGTH = 1000;

const errorMessage = (error: unknown) => (error instanceof ApiError ? error.message : "Erro de conexão. Tente novamente.");

interface ArtistPortfolioSectionProps {
    tattooArtistId: string;
    editable?: boolean;
}

export function ArtistPortfolioSection({ tattooArtistId, editable = false }: ArtistPortfolioSectionProps) {
    const theme = useTheme();
    const { session } = useAuth();
    const [portfolio, setPortfolio] = useState<TattooArtistPortfolio | null>(null);
    const [description, setDescription] = useState("");
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);

    useFocusEffect(useCallback(() => {
        setPortfolio(null);
        if (!session) return;

        api.getTattooArtistPortfolio(session.token, tattooArtistId)
            .then((found) => {
                setPortfolio(found);
                setDescription(found.description);
            })
            .catch(() => setPortfolio(null));
    }, [session?.token, tattooArtistId]));

    if (!portfolio || !session) return null;
    const token = session.token;
    const hasContent = portfolio.description !== "" || portfolio.photos.length > 0;

    if (!editable && !hasContent) return null;

    async function saveDescription() {
        setSaving(true);
        try {
            const updated = await api.updateTattooArtistPortfolioDescription(token, tattooArtistId, description);
            setPortfolio(updated);
            setDescription(updated.description);
            setEditing(false);
        } catch (error) {
            Alert.alert("Não foi possível salvar a descrição", errorMessage(error));
        } finally {
            setSaving(false);
        }
    }

    function cancelEditing() {
        setDescription(portfolio?.description ?? "");
        setEditing(false);
    }

    async function addPhotos() {
        setUploading(true);
        try {
            const picked = await pickPhotos();
            if (picked.length === 0) return;
            const updated = await api.addPortfolioPhotos(token, tattooArtistId, picked.map(({ mimeType, base64 }) => ({ mimeType, base64 })));
            setPortfolio(updated);
        } catch (error) {
            Alert.alert("Não foi possível enviar as fotos", errorMessage(error));
        } finally {
            setUploading(false);
        }
    }

    function deletePhoto(photoId: string) {
        Alert.alert("Excluir foto", "Essa foto será removida do seu portfólio.", [
            { text: "Voltar", style: "cancel" },
            {
                text: "Excluir",
                style: "destructive",
                onPress: async () => {
                    try {
                        await api.deletePortfolioPhoto(token, photoId);
                        setPortfolio((current) => (current ? { ...current, photos: current.photos.filter((photo) => photo.id !== photoId) } : current));
                    } catch (error) {
                        Alert.alert("Não foi possível excluir", errorMessage(error));
                    }
                },
            },
        ]);
    }

    return (
        <View style={[styles.container, { borderTopColor: theme.backgroundSelected }]}>
            <View style={styles.titleRow}>
                <Text style={[styles.title, { color: theme.backgroundElement }]}>Portfólio</Text>
                {editable && !editing && (
                    <Pressable onPress={() => setEditing(true)} hitSlop={8} accessibilityLabel="Editar descrição do portfólio">
                        <Text style={[styles.link, { color: theme.backgroundElement }]}>Editar descrição</Text>
                    </Pressable>
                )}
            </View>

            {editing ? (
                <View style={styles.editor}>
                    <TextInput
                        value={description}
                        onChangeText={setDescription}
                        multiline
                        maxLength={MAX_DESCRIPTION_LENGTH}
                        placeholder="Fale sobre o seu estilo e os seus trabalhos"
                        placeholderTextColor={theme.placeholder}
                        style={[styles.input, { backgroundColor: theme.backgroundInput, color: theme.textInput }]}
                        autoFocus
                    />
                    <Text style={[styles.counter, { color: theme.textSecondary }]}>{description.length}/{MAX_DESCRIPTION_LENGTH}</Text>
                    <Button label={saving ? "Salvando..." : "Salvar descrição"} onPress={saveDescription} disabled={saving} />
                    <Pressable onPress={cancelEditing} disabled={saving} hitSlop={8}>
                        <Text style={[styles.link, { color: theme.textSecondary, textAlign: "center" }]}>Cancelar</Text>
                    </Pressable>
                </View>
            ) : (
                (portfolio.description !== "" || editable) && (
                    <Text style={{ color: portfolio.description ? theme.text : theme.placeholder, lineHeight: 20 }}>
                        {portfolio.description || "Adicione uma descrição ao seu portfólio"}
                    </Text>
                )
            )}

            <PhotoGrid
                photos={portfolio.photos.map((photo) => ({ key: photo.id, uri: photoUrl(photo.url) }))}
                onLongPressPhoto={editable ? (photo) => deletePhoto(photo.key) : undefined}
            />

            {editable && (
                uploading ? (
                    <ActivityIndicator color={theme.backgroundElement} />
                ) : (
                    <>
                        <Pressable onPress={addPhotos} hitSlop={8}>
                            <Text style={[styles.link, { color: theme.backgroundElement, textAlign: "center" }]}>Adicionar fotos (até 10)</Text>
                        </Pressable>
                        {portfolio.photos.length > 0 && (
                            <Text style={{ color: theme.textSecondary, fontSize: 12, textAlign: "center" }}>Segure uma foto para excluí-la.</Text>
                        )}
                    </>
                )
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: { gap: 10, marginHorizontal: 24, marginTop: 20, paddingTop: 14, borderTopWidth: 1 },
    titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    title: { fontSize: 18, fontWeight: "700" },
    editor: { gap: 8 },
    input: { minHeight: 130, borderWidth: 2, borderColor: "#A4ABB8", borderRadius: 15, padding: 15, textAlignVertical: "top" },
    counter: { alignSelf: "flex-end", fontSize: 12 },
    link: { fontWeight: "600" },
})
