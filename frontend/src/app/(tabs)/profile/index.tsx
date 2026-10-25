import React, { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Image } from "expo-image";
import { FontAwesome6 } from "@expo/vector-icons";
import MenuComponent from "@/components/MenuComponent";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { api, photoUrl } from "@/services/api";

type ProfileInfo = { name: string; role: string; description: string; coverUrl: string | null; isStudio: boolean };

export default function ProfileScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const [profile, setProfile] = useState<ProfileInfo | null>(null);

  useFocusEffect(
    useCallback(() => {
      setProfile(null);
      if (!session) return;

      if (session.tattooStudioId) {
        Promise.all([
          api.getTattooStudio(session.token, session.tattooStudioId),
          api.listStudioEnvironments(session.token, session.tattooStudioId),
        ])
          .then(([found, environments]) => {
            const cover = environments.flatMap((environment) => environment.photos)[0];
            setProfile({
              name: found.tattooStudioName,
              role: "Estúdio",
              description: found.description,
              coverUrl: cover ? photoUrl(cover.url) : null,
              isStudio: true,
            });
          })
          .catch(() => setProfile(null));
      } else if (session.tattooArtistId) {
        api.getTattooArtist(session.token, session.tattooArtistId)
          .then((found) => setProfile({ name: found.name, role: "Tatuador", description: "", coverUrl: null, isStudio: false }))
          .catch(() => setProfile(null));
      }
    }, [session])
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {profile && (
        <View style={styles.header}>
          {profile.isStudio && (
            <Pressable
              onPress={() => router.push("/profile/photos")}
              style={[styles.cover, { backgroundColor: theme.backgroundInput }]}
              accessibilityLabel="Fotos do estúdio"
            >
              {profile.coverUrl ? (
                <Image source={{ uri: profile.coverUrl }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
              ) : (
                <FontAwesome6 name="camera" size={36} color={theme.backgroundElement} />
              )}
            </Pressable>
          )}
          <Text style={[styles.name, { color: theme.backgroundElement }]}>{profile.name}</Text>
          <Text style={{ color: theme.textSecondary }}>{profile.role}</Text>
          {profile.description !== "" && (
            <Text style={[styles.description, { color: theme.text }]} numberOfLines={4}>
              {profile.description}
            </Text>
          )}
        </View>
      )}
      <MenuComponent />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "space-between", gap: 12 },
  header: { paddingHorizontal: 24, paddingTop: 24, alignItems: "center", gap: 4 },
  cover: { alignSelf: "stretch", height: 130, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  name: { fontSize: 18, fontWeight: "600", marginTop: 12 },
  description: { textAlign: "center", marginTop: 10, lineHeight: 20 },
});
