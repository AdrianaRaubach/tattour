import { Pressable, FlatList, Text, StyleSheet, View } from "react-native";
import { useTheme } from "@/hooks/use-theme";
import { CardHomeTattooArtist } from "./CardHomeTattooArtist";
import type { VacancyWithStudio } from "@/services/api";

interface CarouselHomeProps {
    title: string;
    label?: string
    vacancies: VacancyWithStudio[];
    emptyMessage?: string;
    onPressItem: (vacancy: VacancyWithStudio) => void;
}

export function CarouselHome({ title, vacancies, onPressItem, emptyMessage = "Nenhuma vaga encontrada", label }: CarouselHomeProps) {
    const theme = useTheme();
    return (
        <View style={styles.section}>
            <Text style={{color: theme.text, fontSize: 28}}>{title}</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 18 }}>{label}</Text>
            {vacancies.length === 0 ? (
                <Text style={{ color: theme.textSecondary}}>{emptyMessage}</Text>
                ) : (
                    <FlatList 
                        horizontal
                        data={vacancies}
                        keyExtractor={(item) => item.id}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.list}
                        renderItem={({ item }) => (
                            <CardHomeTattooArtist
                                studioName={item.tattooStudio.tattooStudioName}
                                address={`${item.tattooStudio.address.neighborhood}, ${item.tattooStudio.address.city}`}
                                date={`${new Date(item.date).toLocaleDateString("pt-BR", { timeZone: "UTC" })} · ${item.startTime} - ${item.endTime}`}
                                dailyRate={item.dailyRate ?? undefined}
                                percentageValue={item.percentageValue ?? undefined}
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