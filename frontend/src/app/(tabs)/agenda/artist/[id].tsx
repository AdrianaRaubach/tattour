import React, { useCallback, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { ArtistProfileHeader } from "@/components/ArtistProfileHeader";
import { ArtistPortfolioSection } from "@/components/ArtistPortfolioSection";
import { ReviewsSection } from "@/components/ReviewsSection";
import { ScreenHeader } from "@/components/ScreenHeader";
import { api, type ReviewPage } from "@/services/api";

export default function ArtistProfileScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [reviews, setReviews] = useState<ReviewPage | null>(null);
  const [loadingReviews, setLoadingReviews] = useState(false);

  const loadReviews = useCallback(async (page: number) => {
    if (!session || !id) return;
    setLoadingReviews(true);
    try {
      setReviews(await api.listTattooArtistReviews(session.token, id, page));
    } catch {
      setReviews(null);
    } finally {
      setLoadingReviews(false);
    }
  }, [session?.token, id]);

  useFocusEffect(useCallback(() => {
    setReviews(null);
    loadReviews(1);
  }, [loadReviews]));

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={[styles.frame, { borderColor: theme.backgroundElement }]}>
        <ScreenHeader title="Perfil do tatuador" />
        {id && (
          <ScrollView contentContainerStyle={styles.content}>
            <ArtistProfileHeader
              tattooArtistId={id}
              editable={false}
              rating={reviews ? { average: reviews.average, total: reviews.total } : null}
            />
            <ArtistPortfolioSection tattooArtistId={id} />
            <ReviewsSection
              reviews={reviews}
              loading={loadingReviews}
              onChangePage={loadReviews}
              emptyMessage="Este tatuador ainda não recebeu avaliações."
            />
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
