import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import { FontAwesome6 } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useTheme } from "@/hooks/use-theme";
import { photoUrl, type StudioSearchResult } from "@/services/api";
import { FavoriteButton } from "./FavoriteButton";
import { RatingBadge } from "./RatingBadge";
import { formatPrice, formatRegion } from "@/utils/format";

interface StudioListCardProps {
  studio: StudioSearchResult;
  onPress: () => void;
  onToggleFavorite?: () => void;
}

export function StudioListCard({ studio, onPress, onToggleFavorite }: StudioListCardProps) {
  const theme = useTheme();
  const { address } = studio;
  const price = formatPrice(studio.minDailyRate, studio.minPercentageValue);

  return (
    <Pressable onPress={onPress} style={[styles.card, { backgroundColor: theme.backgroundCard, borderColor: theme.backgroundSelected }]}>
      <View style={styles.titleRow}>
        <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>{studio.tattooStudioName}</Text>
        <RatingBadge rating={studio.rating} size={12} />
      </View>
      <Text style={{ color: theme.textSecondary, fontSize: 12 }} numberOfLines={1}>
        {`${address.street}, ${address.number} - ${address.neighborhood}`}
      </Text>

      <View style={[styles.image, { backgroundColor: theme.backgroundInput }]}>
        {studio.coverPhotoUrl && (
          <Image source={{ uri: photoUrl(studio.coverPhotoUrl) }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
        )}
        {onToggleFavorite && (
          <View style={styles.favorite}>
            <FavoriteButton favorited={studio.favorited} onPress={onToggleFavorite} />
          </View>
        )}
      </View>

      <View style={styles.row}>
        <FontAwesome6 name="location-dot" size={12} color={theme.textSecondary} />
        <Text style={{ color: theme.textSecondary, fontSize: 12 }}>{formatRegion(address.city, address.state)}</Text>
      </View>
      {price !== "" && (
        <Text style={{ color: theme.text, fontSize: 13, fontWeight: "600" }}>A partir de {price}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: 14, gap: 6, borderRadius: 16, borderWidth: 1 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  name: { flex: 1, fontSize: 16, fontWeight: "700" },
  image: { height: 120, borderRadius: 12, marginVertical: 4, overflow: "hidden" },
  favorite: { position: "absolute", top: 8, right: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 4 },
});
