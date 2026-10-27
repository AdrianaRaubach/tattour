import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import { useLocalSearchParams } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { PhotoGrid } from "@/components/PhotoGrid";
import { ScreenHeader } from "@/components/ScreenHeader";
import { api, ApiError, photoUrl, type StudioEnvironment } from "@/services/api";

export default function StudioPhotosGalleryScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [environments, setEnvironments] = useState<StudioEnvironment[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session || !id) return;
    api.listStudioEnvironments(session.token, id)
      .then(setEnvironments)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Erro de conexão"));
  }, [session, id]);

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={[styles.frame, { borderColor: theme.backgroundElement }]}>
        <ScreenHeader title="Fotos" />
        {!environments ? (
          <View style={styles.centered}>
            {error ? <Text style={{ color: "red" }}>{error}</Text> : <ActivityIndicator color={theme.backgroundElement} />}
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.content}>
            {environments
              .filter((environment) => environment.photos.length > 0)
              .map((environment) => (
                <View key={environment.id} style={[styles.section, { borderTopColor: theme.backgroundSelected }]}>
                  <Text style={[styles.title, { color: theme.backgroundElement }]}>{environment.name}</Text>
                  <PhotoGrid photos={environment.photos.map((photo) => ({ key: photo.id, uri: photoUrl(photo.url) }))} />
                </View>
              ))}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  frame: { flex: 1, borderWidth: 1, borderRadius: 24, overflow: "hidden" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { padding: 16, gap: 14 },
  section: { gap: 10, paddingTop: 14, borderTopWidth: 1 },
  title: { fontSize: 16, fontWeight: "700" },
});
