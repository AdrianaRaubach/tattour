import { Pressable, Text, StyleSheet, View } from "react-native";
import { useTheme } from "@/hooks/use-theme";
import { FontAwesome6 } from "@expo/vector-icons";

interface CardHomeTattooArtistProps {
    studioName: string;
    favorited?: boolean;
    address?: string;
    date?: string;
    countReviews?: number;
    dailyRate?: number;
    percentageValue?: number;
    image?: string;
    rating?: number;
    onPress: () => void;
}

function formatPrice(dailyRate?: number, percentageValue?: number) {
    if (dailyRate && percentageValue) return `R$ ${dailyRate} ou ${percentageValue}% de comissão`;
    if (dailyRate) return `R$ ${dailyRate}`;
    if (percentageValue) return `${percentageValue}% de comissão`;
    return "";
}

export function CardHomeTattooArtist({ studioName, onPress, favorited, date, countReviews, address, dailyRate, percentageValue, image, rating }: CardHomeTattooArtistProps) {
    const theme = useTheme();
    return (
        <Pressable
            onPress={onPress}
            style={[styles.card]}
        >
            {/* <Image source={{uri: image}}/> */}
            <View>
                <Text style={[{ color: theme.text, fontWeight:"700", fontSize: 16 }]} numberOfLines={1}>{studioName}</Text>
                {rating != null && (
                    <View>
                        <FontAwesome6 name="star" size={12} color="yellow" />
                        <Text style={[{ color: theme.text, fontSize: 16, }]}>{rating}</Text>
                        <Text style={[{ color: theme.text, fontSize: 16, }]}>({countReviews})</Text>
                    </View>
                )}

                <View style={styles.row}>
                    <FontAwesome6 name="location-pin" size={12} color="black" />
                    <Text style={[{ color: theme.textSecondary, fontSize: 14, }]}>{address}</Text>
                </View>
                <Text style={{ color: theme.text, fontSize: 14, fontWeight: "600" }}>{date}</Text>
                <Text style={{ color: theme.text, fontSize: 14, fontWeight: "600"}}>{formatPrice(dailyRate, percentageValue)}</Text>

            </View>
        </Pressable>

    );
}

const styles = StyleSheet.create({
    card: { width: 300, shadowOpacity: 0.2},
    row: { flexDirection: "row", alignItems: "center", gap: 6 },
});