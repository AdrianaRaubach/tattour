import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import { router, useLocalSearchParams } from "expo-router";
import { FontAwesome6 } from "@expo/vector-icons";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/Button";
import { ScreenHeader } from "@/components/ScreenHeader";
import { PhotoGrid } from "@/components/PhotoGrid";
import { FavoriteButton } from "@/components/FavoriteButton";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { RatingBadge } from "@/components/RatingBadge";
import { ReviewsSection } from "@/components/ReviewsSection";
import { useToggleFavorite } from "@/hooks/use-toggle-favorite";
import { api, ApiError, photoUrl, type ReviewPage, type StudioEnvironment, type TattooStudioDetail } from "@/services/api";
import { STANDARD_FACILITIES, AMENITIES, ACCESSIBILITY } from "@/constants/studio-information";
import { formatCurrency, formatPrice, formatRegion, groupOpeningHours } from "@/utils/format";

function Section({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={[styles.section, { borderTopColor: theme.backgroundSelected }]}>
      <Text style={[styles.sectionTitle, { color: theme.backgroundElement }]}>{title}</Text>
      {children}
    </View>
  );
}

function Chips({ items }: { items: string[] }) {
  const theme = useTheme();
  if (items.length === 0) {
    return <Text style={{ color: theme.textSecondary }}>Não informado</Text>;
  }
  return (
    <View style={styles.chips}>
      {items.map((item) => (
        <Text key={item} style={[styles.chip, { color: theme.text, borderColor: theme.backgroundElement }]}>{item}</Text>
      ))}
    </View>
  );
}

export default function StudioScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [studio, setStudio] = useState<TattooStudioDetail | null>(null);
  const [environments, setEnvironments] = useState<StudioEnvironment[]>([]);
  const [favorited, setFavorited] = useState(false);
  const [reviews, setReviews] = useState<ReviewPage | null>(null);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const toggleFavorite = useToggleFavorite();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session || !id) return;
    Promise.all([api.getTattooStudio(session.token, id), api.listStudioEnvironments(session.token, id)])
      .then(([foundStudio, foundEnvironments]) => {
        setStudio(foundStudio);
        setEnvironments(foundEnvironments);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Erro de conexão"));

    if (session.tattooArtistId) {
      api.listFavoriteStudios(session.token)
        .then((favorites) => setFavorited(favorites.some((favorite) => favorite.id === id)))
        .catch(() => setFavorited(false));
    }
  }, [session, id]);

  const loadReviews = useCallback(async (page: number) => {
    if (!session || !id) return;
    setLoadingReviews(true);
    try {
      setReviews(await api.listTattooStudioReviews(session.token, id, page));
    } catch {
      setReviews(null);
    } finally {
      setLoadingReviews(false);
    }
  }, [session?.token, id]);

  useEffect(() => {
    loadReviews(1);
  }, [loadReviews]);

  async function handleToggleFavorite() {
    if (!id) return;
    setFavorited(!favorited);
    setFavorited(await toggleFavorite(id, favorited));
  }

  if (error || !studio) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.background }]}>
        {error ? <Text style={{ color: "red" }}>{error}</Text> : <ActivityIndicator color={theme.backgroundElement} />}
      </View>
    );
  }

  const { address } = studio;
  const groups = groupOpeningHours(studio.openingHours);
  const activeOf = (kind: string, options: string[]) => {
    const active = studio.additionalInformation
      .filter((item) => item.kind === kind && item.active)
      .map((item) => item.description.toLowerCase());
    return options.filter((option) => active.includes(option.toLowerCase()));
  };
  const minDailyRate = Math.min(...studio.openingHours.map((hour) => hour.dailyRate ?? Infinity));
  const minPercentage = Math.min(...studio.openingHours.map((hour) => hour.percentageValue ?? Infinity));
  const allPhotos = environments.flatMap((environment) => environment.photos);
  const startingPrice = formatPrice(Number.isFinite(minDailyRate) ? minDailyRate : null, Number.isFinite(minPercentage) ? minPercentage : null);

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={[styles.frame, { borderColor: theme.backgroundElement }]}>
        <ScreenHeader
          title={studio.tattooStudioName}
          right={session?.tattooArtistId ? <FavoriteButton favorited={favorited} onPress={handleToggleFavorite} size={16} /> : undefined}
        />

        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.summary}>
            {studio.identityVerified && <VerifiedBadge />}
            <View style={styles.addressRow}>
              <Text style={[styles.address, { color: theme.text }]}>
                {`${address.street}, ${address.number} - ${address.neighborhood}`}
              </Text>
              {reviews && <RatingBadge rating={{ average: reviews.average, total: reviews.total }} />}
            </View>
            <View style={styles.row}>
              <FontAwesome6 name="location-dot" size={12} color={theme.textSecondary} />
              <Text style={{ color: theme.textSecondary, fontSize: 13 }}>{formatRegion(address.city, address.state)}</Text>
            </View>
            {startingPrice !== "" && (
              <Text style={{ color: theme.text, fontSize: 13, fontWeight: "600" }}>A partir de {startingPrice}</Text>
            )}
          </View>

          {allPhotos.length > 0 ? (
            <>
              <PhotoGrid photos={allPhotos.slice(0, 3).map((photo) => ({ key: photo.id, uri: photoUrl(photo.url) }))} />
              <Pressable onPress={() => router.push({ pathname: "/explore/studio/[id]/photos", params: { id: studio.id } })} hitSlop={8}>
                <Text style={[styles.link, { color: theme.backgroundElement }]}>
                  {`Ver todas as fotos (${allPhotos.length})`}
                </Text>
              </Pressable>
            </>
          ) : (
            <View style={[styles.photo, styles.photoLarge, styles.noPhotos, { backgroundColor: theme.backgroundInput }]}>
              <Text style={{ color: theme.textSecondary }}>O estúdio ainda não adicionou fotos</Text>
            </View>
          )}

          {studio.description !== "" && (
            <Text style={{ color: theme.text, fontSize: 13, lineHeight: 19 }}>{studio.description}</Text>
          )}

          <Section title="Valores e funcionamento">
            {groups.length === 0 && <Text style={{ color: theme.textSecondary }}>O estúdio ainda não cadastrou seus horários.</Text>}
            {groups.map((group) => (
              <View key={group.label} style={styles.group}>
                <View style={styles.groupHeader}>
                  <Text style={{ color: theme.text, fontWeight: "700" }}>{group.label}</Text>
                  <Text style={{ color: theme.textSecondary }}>{`${group.openTime} às ${group.closeTime}`}</Text>
                </View>
                <View style={styles.prices}>
                  <View style={styles.price}>
                    <Text style={[styles.priceLabel, { color: theme.backgroundElement }]}>Porcentagem (%)</Text>
                    <Text style={[styles.priceValue, { color: theme.text, borderColor: theme.backgroundElement }]}>
                      {group.percentageValue != null ? `${group.percentageValue}%` : "—"}
                    </Text>
                  </View>
                  <View style={styles.price}>
                    <Text style={[styles.priceLabel, { color: theme.backgroundElement }]}>Diária</Text>
                    <Text style={[styles.priceValue, { color: theme.text, borderColor: theme.backgroundElement }]}>
                      {group.dailyRate != null ? formatCurrency(group.dailyRate) : "—"}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
            <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
              {`Recebe até ${studio.capacity} ${studio.capacity === 1 ? "tatuador" : "tatuadores"} por dia`}
            </Text>
          </Section>

          <Section title="Estrutura">
            <Chips items={activeOf("STANDARD_FACILITIES", STANDARD_FACILITIES)} />
          </Section>
          <Section title="Comodidades">
            <Chips items={activeOf("AMENITIES", AMENITIES)} />
          </Section>
          <Section title="Acessibilidade">
            <Chips items={activeOf("ACCESSIBILITY", ACCESSIBILITY)} />
          </Section>

          <ReviewsSection
            reviews={reviews}
            loading={loadingReviews}
            onChangePage={loadReviews}
            emptyMessage="Este estúdio ainda não recebeu avaliações."
            style={styles.reviews}
          />
        </ScrollView>

        {session?.tattooArtistId && groups.length > 0 && (
          <View style={styles.footer}>
            <Button
              label="Agendar"
              onPress={() => router.push({ pathname: "/explore/studio/[id]/booking", params: { id: studio.id } })}
            />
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
  content: { padding: 16, gap: 14, paddingBottom: 24 },
  summary: { gap: 4 },
  addressRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  address: { flex: 1, fontSize: 15, fontWeight: "600" },
  reviews: { marginHorizontal: 0, marginTop: 0 },
  row: { flexDirection: "row", alignItems: "center", gap: 4 },
  photo: { borderRadius: 14 },
  photoLarge: { height: 160 },
  noPhotos: { alignItems: "center", justifyContent: "center" },
  link: { fontWeight: "600", textAlign: "right" },
  section: { gap: 10, paddingTop: 14, borderTopWidth: 1 },
  sectionTitle: { fontSize: 18, fontWeight: "700" },
  group: { gap: 6 },
  groupHeader: { flexDirection: "row", justifyContent: "space-between" },
  prices: { flexDirection: "row", gap: 10 },
  price: { flex: 1, gap: 4 },
  priceLabel: { fontSize: 12, fontWeight: "700" },
  priceValue: { borderWidth: 1, borderRadius: 16, paddingVertical: 8, textAlign: "center", fontWeight: "600" },
  chips: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 8 },
  chip: { width: "48%", borderWidth: 1, borderRadius: 20, paddingVertical: 8, textAlign: "center", fontWeight: "600", fontSize: 13 },
  footer: { padding: 12 },
});
