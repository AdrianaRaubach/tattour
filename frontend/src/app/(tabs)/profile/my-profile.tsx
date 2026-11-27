import React from "react";
import { StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { ArtistProfileHeader } from "@/components/ArtistProfileHeader";
import { ArtistPortfolioSection } from "@/components/ArtistPortfolioSection";
import { ScreenHeader } from "@/components/ScreenHeader";

export default function MyProfileScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const tattooArtistId = session?.tattooArtistId;

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={[styles.frame, { borderColor: theme.backgroundElement }]}>
        <ScreenHeader title="Meu portfólio" />
        {tattooArtistId ? (
          <KeyboardAwareScrollView bottomOffset={24} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <ArtistProfileHeader tattooArtistId={tattooArtistId} />
            <ArtistPortfolioSection tattooArtistId={tattooArtistId} editable />
          </KeyboardAwareScrollView>
        ) : (
          <View style={styles.centered}>
            <Text style={{ color: theme.textSecondary }}>Esta tela é só para o perfil de tatuador.</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  frame: { flex: 1, borderWidth: 1, borderRadius: 24, overflow: "hidden" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { paddingBottom: 32 },
});
