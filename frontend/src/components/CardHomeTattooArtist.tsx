import { Pressable, Text, StyleSheet, View } from "react-native";
import { useTheme } from "@/hooks/use-theme";
import { FontAwesome6 } from "@expo/vector-icons";

interface CardHomeProps {
    studioName: string;
    favorited?: boolean;
    countReviews: number;
    address: string;
    dailyRate: number;
    percentageValue: number;
    image: string;
    rating: number;
    onPress: () => void;
}

export function CardHome({ studioName, onPress, favorited, countReviews, address, dailyRate, percentageValue, image, rating }: CardHomeProps) {
    const theme = useTheme();
    return (
        <Pressable
            onPress={onPress}
            style={[styles.card, { alignItems:"center", padding: 25, backgroundColor: theme.backgroundCard, borderRadius: 18, borderColor:theme. backgroundElement, borderWidth: 1, shadowColor: theme.backgroundElement, shadowOpacity: 80 }]}
        >
            {/* <Image src={string}>{string}</Image> */}
            <View>
                <Text style={[{ color: theme.backgroundElement, fontWeight:"700", fontSize: 20, textAlign: "center" }]}>{studioName}</Text>
                <View>

                    <FontAwesome6 name="star" size={24} color="black" />
                    <Text>{rating}</Text>
                    <Text>({countReviews})</Text>
                </View>

            </View>
        </Pressable>

    );
}

const styles = StyleSheet.create({
    card: { padding: 15, borderRadius: 15, alignItems:"center", alignContent: "center", boxShadow: "#f2f2f2"},
});