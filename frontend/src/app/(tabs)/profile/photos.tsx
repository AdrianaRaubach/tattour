import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/Button";
import { FormInput } from "@/components/FormInput";
import { PhotoGrid } from "@/components/PhotoGrid";
import { api, ApiError, photoUrl, type StudioEnvironment } from "@/services/api";
import { pickPhotos, type PickedPhoto } from "@/utils/photos";
import { FramedScreen } from "@/components/FramedScreen";

const errorMessage = (error: unknown) => (error instanceof ApiError ? error.message : "Erro de conexão. Tente novamente.");

export default function StudioPhotosScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const studioId = session?.tattooStudioId;
  const [environments, setEnvironments] = useState<StudioEnvironment[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newPhotos, setNewPhotos] = useState<PickedPhoto[]>([]);
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!session || !studioId) return;
    api.listStudioEnvironments(session.token, studioId)
      .then(setEnvironments)
      .catch((error) => setLoadError(errorMessage(error)));
  }, [session, studioId]);

  if (!environments) {
    return (
      <FramedScreen title="Fotos do estúdio">
        <View style={styles.centered}>
          {loadError ? <Text style={{ color: "red" }}>{loadError}</Text> : <ActivityIndicator color={theme.backgroundElement} />}
        </View>
      </FramedScreen>
    );
  }

  const replaceEnvironment = (updated: StudioEnvironment) =>
    setEnvironments((current) => current?.map((item) => (item.id === updated.id ? updated : item)) ?? null);

  async function addPhotos(environment: StudioEnvironment) {
    if (!session) return;
    setBusyId(environment.id);
    try {
      const picked = await pickPhotos();
      if (picked.length === 0) return;
      const photos = picked.map(({ mimeType, base64 }) => ({ mimeType, base64 }));
      replaceEnvironment(await api.addEnvironmentPhotos(session.token, environment.id, photos));
    } catch (error) {
      Alert.alert("Não foi possível enviar as fotos", errorMessage(error));
    } finally {
      setBusyId(null);
    }
  }

  function deleteEnvironment(environment: StudioEnvironment) {
    Alert.alert("Excluir ambiente", `"${environment.name}" e todas as suas fotos serão excluídos.`, [
      { text: "Voltar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          if (!session) return;
          setBusyId(environment.id);
          try {
            await api.deleteStudioEnvironment(session.token, environment.id);
            setEnvironments((current) => current?.filter((item) => item.id !== environment.id) ?? null);
          } catch (error) {
            Alert.alert("Não foi possível excluir", errorMessage(error));
          } finally {
            setBusyId(null);
          }
        },
      },
    ]);
  }

  function deletePhoto(environment: StudioEnvironment, photoId: string) {
    Alert.alert("Excluir foto", "Essa foto será removida do ambiente.", [
      { text: "Voltar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          if (!session) return;
          try {
            await api.deleteStudioPhoto(session.token, photoId);
            replaceEnvironment({ ...environment, photos: environment.photos.filter((photo) => photo.id !== photoId) });
          } catch (error) {
            Alert.alert("Não foi possível excluir", errorMessage(error));
          }
        },
      },
    ]);
  }

  async function selectNewPhotos() {
    setPicking(true);
    setFormError(null);
    try {
      const picked = await pickPhotos();
      if (picked.length > 0) setNewPhotos(picked);
    } catch {
      setFormError("Não foi possível abrir as fotos");
    } finally {
      setPicking(false);
    }
  }

  async function saveEnvironment() {
    if (!session || !studioId) return;
    if (newName.trim().length < 2) return setFormError("Informe o nome do ambiente");
    if (newPhotos.length === 0) return setFormError("Selecione pelo menos uma foto");

    setSaving(true);
    setFormError(null);
    try {
      const created = await api.createStudioEnvironment(session.token, studioId, {
        name: newName.trim(),
        photos: newPhotos.map(({ mimeType, base64 }) => ({ mimeType, base64 })),
      });
      setEnvironments((current) => [...(current ?? []), created]);
      setNewName("");
      setNewPhotos([]);
    } catch (error) {
      setFormError(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <FramedScreen title="Fotos do estúdio">
      <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.container}>
        {environments.length === 0 && (
          <Text style={{ color: theme.textSecondary, textAlign: "center" }}>
            Mostre seu estúdio para os tatuadores: crie um ambiente, como "Sala de espera", e adicione as fotos dele.
          </Text>
        )}

        {environments.map((environment) => (
          <View key={environment.id} style={[styles.section, { borderTopColor: theme.backgroundSelected }]}>
            <Text style={[styles.sectionTitle, { color: theme.backgroundElement }]}>{environment.name}</Text>
            <PhotoGrid
              photos={environment.photos.map((photo) => ({ key: photo.id, uri: photoUrl(photo.url) }))}
              onLongPressPhoto={(photo) => deletePhoto(environment, photo.key)}
            />
            {environment.photos.length === 0 && <Text style={{ color: theme.textSecondary }}>Nenhuma foto neste ambiente</Text>}
            {busyId === environment.id ? (
              <ActivityIndicator color={theme.backgroundElement} />
            ) : (
              <View style={styles.links}>
                <Pressable onPress={() => addPhotos(environment)} hitSlop={8}>
                  <Text style={[styles.link, { color: theme.backgroundElement }]}>Adicionar fotos</Text>
                </Pressable>
                <Pressable onPress={() => deleteEnvironment(environment)} hitSlop={8}>
                  <Text style={[styles.link, { color: theme.statusColorCancelled }]}>Excluir ambiente</Text>
                </Pressable>
              </View>
            )}
          </View>
        ))}

        {environments.some((environment) => environment.photos.length > 0) && (
          <Text style={{ color: theme.textSecondary, fontSize: 12, textAlign: "center" }}>Segure uma foto para excluí-la.</Text>
        )}

        <View style={[styles.card, { backgroundColor: theme.backgroundCard }]}>
          <Text style={[styles.sectionTitle, { color: theme.backgroundElement }]}>Novo ambiente</Text>
          <FormInput label="Nome do ambiente" placeholder="Sala de procedimento" value={newName} onChangeText={setNewName} />

          <PhotoGrid
            photos={newPhotos.map((photo, index) => ({ key: `${index}-${photo.uri}`, uri: photo.uri }))}
            onLongPressPhoto={(photo) => setNewPhotos((current) => current.filter((item, index) => `${index}-${item.uri}` !== photo.key))}
          />

          <Pressable onPress={selectNewPhotos} disabled={picking} hitSlop={8}>
            <Text style={[styles.link, { color: theme.backgroundElement, textAlign: "center" }]}>
              {picking ? "Preparando fotos..." : newPhotos.length > 0 ? `${newPhotos.length} foto(s) selecionada(s) · trocar` : "Selecionar fotos (até 10)"}
            </Text>
          </Pressable>

          {formError && <Text style={{ color: "red", textAlign: "center" }}>{formError}</Text>}
          <Button label={saving ? "Enviando..." : "Salvar ambiente"} disabled={saving || picking} onPress={saveEnvironment} />
        </View>
      </KeyboardAwareScrollView>
    </FramedScreen>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 16, gap: 20 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  section: { gap: 10, paddingTop: 14, borderTopWidth: 1 },
  sectionTitle: { fontSize: 16, fontWeight: "700" },
  links: { flexDirection: "row", justifyContent: "space-between" },
  link: { fontWeight: "600" },
  card: { borderRadius: 18, padding: 15, gap: 12 },
});
