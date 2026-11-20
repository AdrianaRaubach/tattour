import { Pressable, FlatList, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";
import { CardHomeTattooArtist } from "./CardHomeTattooArtist";
import { photoUrl, type StudioSearchResult } from "@/services/api";

interface CarouselHomeProps {
    title: string;
    label?: string
    studios: StudioSearchResult[];
    emptyMessage?: string;
    onPressItem: (studio: StudioSearchResult) => void;
    onToggleFavorite?: (studio: StudioSearchResult) => void;
}

export function CarouselHome({ title, studios, onPressItem, onToggleFavorite, emptyMessage = "Nenhum estúdio encontrado", label }: CarouselHomeProps) {
    const theme = useTheme();
    return (
        <View style={styles.section}>
            <Text style={{color: theme.text, fontSize: 28}}>{title}</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 18 }}>{label}</Text>
            {studios.length === 0 ? (
                <Text style={{ color: theme.textSecondary}}>{emptyMessage}</Text>
                ) : (
                    <FlatList 
                        horizontal
                        data={studios}
                        keyExtractor={(item) => item.id}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.list}
                        renderItem={({ item }) => (
                            <CardHomeTattooArtist
                                studioName={item.tattooStudioName}
                                address={`${item.address.neighborhood}, ${item.address.city}`}
                                dailyRate={item.minDailyRate ?? undefined}
                                percentageValue={item.minPercentageValue ?? undefined}
                                image={item.coverPhotoUrl ? photoUrl(item.coverPhotoUrl) : undefined}
                                favorited={item.favorited}
                                rating={item.rating.average}
                                countReviews={item.rating.total}
                                onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(item) : undefined}
                                onPress={() => onPressItem(item)}
                            />  
                        )}
                    />
                )
            }
        </View>
    );
}

const styles = StyleSheet.create({
    section: { gap: 1 },
    title: { fontSize: 18, fontWeight: "600" },
    list: { gap: 12, paddingRight: 24 }
});