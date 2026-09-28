import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "@/hooks/use-theme";
import { Item } from "@/components/Item"

interface ItemsCardProps {
    title: string;
    items: string[];
    selectedItems : string[];
    onToggleItem: (item: string) => void;
}

export function ItemsCard({ title, items, selectedItems, onToggleItem }: ItemsCardProps) {
    const theme = useTheme();
    return (
        <View
            style={[styles.card, { backgroundColor: theme.backgroundCard, gap: 10 }]}
        >
            <Text style={[{ color: theme.backgroundElement, fontWeight:"700", fontSize: 20}]}>{title}</Text>
            <View style={styles.itemsWrap}>
                {items.map((item) => (
                    <Item 
                        label={item}
                        key={item}
                        selected={selectedItems.includes(item)}
                        onPress={()=> onToggleItem(item)}/>
                ))}
            </View>
        </View>

    );
}

const styles = StyleSheet.create({
    card: { padding: 15, borderRadius: 15 },
    itemsWrap: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        rowGap: 10,
    },
    itemWrapper: { width: "48%" }
});