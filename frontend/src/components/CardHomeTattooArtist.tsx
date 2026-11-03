import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";
import { FontAwesome6 } from "@expo/vector-icons";
import { Image } from "expo-image";
import { FavoriteButton } from "./FavoriteButton";
import { RatingBadge } from "./RatingBadge";

interface CardHomeTattooArtistProps {
    studioName: string;
    favorited?: boolean;
    address?: string;
    countReviews?: number;
    dailyRate?: number;
    percentageValue?: number;
    image?: string;
    rating?: number | null;
    onPress: () => void;
    onToggleFavorite?: () => void;
}

function formatPrice(dailyRate?: number, percentageValue?: number) {
    if (dailyRate && percentageValue) return `R$ ${dailyRate} ou ${percentageValue}% de comissão`;
    if (dailyRate) return `R$ ${dailyRate}`;
    if (percentageValue) return `${percentageValue}% de comissão`;
    return "";
}

export function CardHomeTattooArtist({ studioName, onPress, onToggleFavorite, favorited, countReviews, address, dailyRate, percentageValue, image, rating }: CardHomeTattooArtistProps) {
    const theme = useTheme();
    return (
        <Pressable
            onPress={onPress}
            style={[styles.card]}
        >
            <View style={[styles.image, { backgroundColor: theme.backgroundInput }]}>
                {image && <Image source={{ uri: image }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />}
                {onToggleFavorite && (
                    <View style={styles.favorite}>
                        <FavoriteButton favorited={favorited ?? false} onPress={onToggleFavorite} />
                    </View>
                )}
            </View>
            <View>
                <View style={styles.titleRow}>
                    <Text style={[{ color: theme.text, fontWeight:"700", fontSize: 16, flex: 1 }]} numberOfLines={1}>{studioName}</Text>
                    {countReviews != null && <RatingBadge rating={{ average: rating ?? null, total: countReviews }} size={12} />}
                </View>

                <View style={styles.row}>
                    <FontAwesome6 name="location-dot" size={12} color={theme.textSecondary} />
                    <Text style={[{ color: theme.textSecondary, fontSize: 14, }]}>{address}</Text>
                </View>
                <Text style={{ color: theme.text, fontSize: 14, fontWeight: "600"}}>{formatPrice(dailyRate, percentageValue)}</Text>
            </View>
        </Pressable>

    );
}

const styles = StyleSheet.create({
    card: { width: 300, shadowOpacity: 0.2, gap: 8 },
    image: { height: 150, borderRadius: 16, overflow: "hidden" },
    favorite: { position: "absolute", top: 8, right: 8 },
    row: { flexDirection: "row", alignItems: "center", gap: 4 },
    titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
});