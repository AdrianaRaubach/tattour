import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { FontAwesome6 } from "@expo/vector-icons";
import { Text } from "@/components/AppText";
import { FramedScreen } from "@/components/FramedScreen";
import { ReviewsSection } from "@/components/ReviewsSection";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { api, type ReviewPage } from "@/services/api";

export default function MyReviewsScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const isStudio = session?.activeProfile === "tattooStudio";
  const profileId = isStudio ? session?.tattooStudioId : session?.tattooArtistId;
  const [reviews, setReviews] = useState<ReviewPage | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (page: number) => {
    if (!session || !profileId) return;
    setLoading(true);
    try {
      setReviews(isStudio
        ? await api.listTattooStudioReviews(session.token, profileId, page)
        : await api.listTattooArtistReviews(session.token, profileId, page));
    } catch {
      setReviews(null);
    } finally {
      setLoading(false);
    }
  }, [session, profileId, isStudio]);

  useFocusEffect(useCallback(() => { load(1); }, [load]));

  const average = reviews?.average ?? null;
  const rounded = average == null ? 0 : Math.round(average);

  return (
    <FramedScreen title="Minhas avaliações">
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.summary, { backgroundColor: theme.backgroundCard }]}>
          <Text style={[styles.average, { color: theme.textStrong }]}>
            {average == null ? "—" : average.toFixed(1)}
          </Text>
          <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map((star) => (
              <FontAwesome6
                key={star}
                name="star"
                size={18}
                solid={star <= rounded}
                color={star <= rounded ? theme.statusColorPending : theme.textSecondary}
              />
            ))}
          </View>
          <Text style={{ color: theme.textSecondary }}>
            {reviews?.total
              ? `${reviews.total} ${reviews.total === 1 ? "avaliação recebida" : "avaliações recebidas"}`
              : "Nenhuma avaliação recebida"}
          </Text>
        </View>

        <ReviewsSection
          reviews={reviews}
          loading={loading}
          onChangePage={load}
          emptyMessage={isStudio
            ? "Quando um tatuador avaliar o seu estúdio após um guest, a avaliação aparece aqui."
            : "Quando um estúdio avaliar você após um guest, a avaliação aparece aqui."}
          style={styles.list}
        />
      </ScrollView>
    </FramedScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  summary: { alignItems: "center", gap: 6, paddingVertical: 20, borderRadius: 18 },
  average: { fontSize: 40, fontWeight: "700" },
  stars: { flexDirection: "row", gap: 4 },
  list: { marginHorizontal: 0, marginTop: 0 },
});
