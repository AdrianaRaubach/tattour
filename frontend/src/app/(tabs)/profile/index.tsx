import React, { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import { router, useFocusEffect } from "expo-router";
import { Image } from "expo-image";
import { FontAwesome6 } from "@expo/vector-icons";
import MenuComponent from "@/components/MenuComponent";
import { ArtistProfileHeader } from "@/components/ArtistProfileHeader";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { api, photoUrl } from "@/services/api";

type StudioProfile = { name: string; description: string; coverUrl: string | null };

export default function ProfileScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const [studio, setStudio] = useState<StudioProfile | null>(null);

  useFocusEffect(
    useCallback(() => {
      setStudio(null);
      if (!session?.tattooStudioId) return;

      Promise.all([
        api.getTattooStudio(session.token, session.tattooStudioId),
        api.listStudioEnvironments(session.token, session.tattooStudioId),
      ])
        .then(([found, environments]) => {
          const cover = environments.flatMap((environment) => environment.photos)[0];
          setStudio({
            name: found.tattooStudioName,
            description: found.description,
            coverUrl: cover ? photoUrl(cover.url) : null,
          });
        })
        .catch(() => setStudio(null));
    }, [session])
  );

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.container}>
      {session?.tattooArtistId && <ArtistProfileHeader tattooArtistId={session.tattooArtistId} />}
      {studio && (
        <View style={styles.header}>
          <Pressable
            onPress={() => router.push("/profile/photos")}
            style={[styles.cover, { backgroundColor: theme.backgroundInput }]}
            accessibilityLabel="Fotos do estúdio"
          >
            {studio.coverUrl ? (
              <Image source={{ uri: studio.coverUrl }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
            ) : (
              <FontAwesome6 name="camera" size={36} color={theme.backgroundElement} />
            )}
          </Pressable>
          <Text style={[styles.name, { color: theme.backgroundElement }]}>{studio.name}</Text>
          <Text style={{ color: theme.textSecondary }}>Estúdio</Text>
          {studio.description !== "" && (
            <Text style={[styles.description, { color: theme.text }]} numberOfLines={4}>
              {studio.description}
            </Text>
          )}
        </View>
      )}
      <MenuComponent />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "space-between", gap: 12 },
  header: { paddingHorizontal: 24, paddingTop: 24, alignItems: "center", gap: 4 },
  cover: { alignSelf: "stretch", height: 130, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  name: { fontSize: 18, fontWeight: "600", marginTop: 12 },
  description: { textAlign: "center", marginTop: 10, lineHeight: 20 },
});
