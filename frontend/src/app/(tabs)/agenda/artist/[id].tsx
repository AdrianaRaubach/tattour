import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { ArtistProfileHeader } from "@/components/ArtistProfileHeader";
import { ArtistPortfolioSection } from "@/components/ArtistPortfolioSection";
import { ScreenHeader } from "@/components/ScreenHeader";

export default function ArtistProfileScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={[styles.frame, { borderColor: theme.backgroundElement }]}>
        <ScreenHeader title="Perfil do tatuador" />
        {id && (
          <ScrollView contentContainerStyle={styles.content}>
            <ArtistProfileHeader tattooArtistId={id} editable={false} />
            <ArtistPortfolioSection tattooArtistId={id} />
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  frame: { flex: 1, borderWidth: 1, borderRadius: 24, overflow: "hidden" },
  content: { paddingBottom: 32 },
});
