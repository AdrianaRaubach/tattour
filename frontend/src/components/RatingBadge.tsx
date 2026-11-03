import { StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import { FontAwesome6 } from "@expo/vector-icons";
import { useTheme } from "@/hooks/use-theme";
import type { ReviewSummary } from "@/services/api";

export function RatingBadge({ rating, size = 13 }: { rating: ReviewSummary; size?: number }) {
    const theme = useTheme();
    return (
        <View
            style={styles.row}
            accessibilityLabel={rating.average != null ? `Média ${rating.average} de 5, ${rating.total} avaliações` : "Sem avaliações"}
        >
            <FontAwesome6 name="star" size={size} color={theme.statusColorPending} solid />
            <Text style={{ color: theme.textStrong, fontSize: size, fontWeight: "600" }}>
                {rating.average != null ? rating.average.toFixed(1) : "—"}
            </Text>
            <Text style={{ color: theme.textSecondary, fontSize: size }}>{`(${rating.total})`}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: "row", alignItems: "center", gap: 4 },
});
