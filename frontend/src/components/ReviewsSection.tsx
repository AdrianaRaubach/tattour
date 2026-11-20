import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { Text } from "@/components/AppText";
import { FontAwesome6 } from "@expo/vector-icons";
import { useTheme } from "@/hooks/use-theme";
import type { ReviewPage } from "@/services/api";

interface ReviewsSectionProps {
    reviews: ReviewPage | null;
    loading: boolean;
    onChangePage: (page: number) => void;
    emptyMessage: string;
    style?: StyleProp<ViewStyle>;
}

export function ReviewsSection({ reviews, loading, onChangePage, emptyMessage, style }: ReviewsSectionProps) {
    const theme = useTheme();
    const page = reviews?.page ?? 1;
    const totalPages = reviews?.totalPages ?? 1;
    const canGoBack = !loading && page > 1;
    const canGoForward = !loading && page < totalPages;

    const arrow = (direction: "left" | "right", enabled: boolean, target: number) => (
        <Pressable
            onPress={() => onChangePage(target)}
            disabled={!enabled}
            hitSlop={6}
            style={[styles.arrow, { backgroundColor: enabled ? theme.backgroundElement : theme.textSecondary, opacity: enabled ? 1 : 0.5 }]}
            accessibilityRole="button"
            accessibilityLabel={direction === "left" ? "Avaliações anteriores" : "Próximas avaliações"}
        >
            <FontAwesome6 name={direction === "left" ? "arrow-left" : "arrow-right"} size={13} color="#ffffff" />
        </Pressable>
    );

    return (
        <View style={[styles.container, { borderTopColor: theme.backgroundSelected }, style]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: theme.backgroundElement }]}>Avaliações</Text>
                {totalPages > 1 && (
                    <View style={styles.arrows}>
                        {arrow("left", canGoBack, page - 1)}
                        {arrow("right", canGoForward, page + 1)}
                    </View>
                )}
            </View>

            {!reviews && loading && <ActivityIndicator color={theme.backgroundElement} />}

            {reviews && reviews.items.length === 0 && (
                <Text style={{ color: theme.textSecondary }}>{emptyMessage}</Text>
            )}

            {reviews?.items.map((review) => (
                <View key={review.id} style={[styles.item, { borderBottomColor: `${theme.textSecondary}33`, opacity: loading ? 0.5 : 1 }]}>
                    <Text style={[styles.comment, { color: theme.text }]}>
                        <Text style={{ fontWeight: "700", color: theme.textStrong }}>{`${review.authorName}: `}</Text>
                        {review.comment || "Sem comentário."}
                    </Text>
                    <View style={styles.score}>
                        <FontAwesome6 name="star" size={12} color={theme.statusColorPending} solid />
                        <Text style={{ color: theme.textStrong, fontSize: 13, fontWeight: "600" }}>{review.rating.toFixed(1)}</Text>
                    </View>
                </View>
            ))}

            {totalPages > 1 && (
                <Text style={{ color: theme.textSecondary, fontSize: 12, textAlign: "center" }}>{`Página ${page} de ${totalPages}`}</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { marginHorizontal: 24, marginTop: 24, paddingTop: 16, borderTopWidth: 1, gap: 4 },
    header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 },
    title: { fontSize: 20, fontWeight: "700" },
    arrows: { flexDirection: "row", gap: 8 },
    arrow: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
    item: { flexDirection: "row", alignItems: "flex-start", gap: 10, paddingVertical: 10, borderBottomWidth: 1 },
    comment: { flex: 1, fontSize: 13, lineHeight: 18 },
    score: { flexDirection: "row", alignItems: "center", gap: 4 },
});
