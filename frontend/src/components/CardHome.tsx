import { Pressable, Text, StyleSheet, View } from "react-native";
import { useTheme } from "@/hooks/use-theme";
import { FontAwesome6 } from "@expo/vector-icons";

interface CardHomeProps {
    icon: string;
    label: string;
    disabled?: boolean;
    onPress: () => void;
}

export function CardHome({ label, onPress, disabled, icon }: CardHomeProps) {
    const theme = useTheme();
    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            style={[styles.card, { alignItems:"center", padding: 25, backgroundColor: theme.backgroundCard, borderRadius: 18, borderColor:theme. backgroundElement, borderWidth: 1, shadowColor: theme.backgroundElement, shadowOpacity: 80 }]}
        >
            <View style={[{padding: 20 }]}>
                <FontAwesome6 name={icon} size={35} color={theme.backgroundElement} />
            </View>
            <Text style={[{ color: theme.backgroundElement, fontWeight:"700", fontSize: 20, textAlign: "center" }]}>{label}</Text>
        </Pressable>

    );
}

const styles = StyleSheet.create({
    card: { padding: 15, borderRadius: 15, alignItems:"center", alignContent: "center", boxShadow: "#f2f2f2"},
});