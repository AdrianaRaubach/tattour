import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";
import { FontAwesome6 } from "@expo/vector-icons";
import { FontFamily } from "@/constants/theme";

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
            style={[styles.card, { backgroundColor: theme.backgroundCard, borderColor: theme.backgroundSelected, shadowColor: theme.backgroundElement }]}
        >
            <FontAwesome6 name={icon} size={36} color={theme.backgroundSelected} />
            <Text style={[styles.label, { color: theme.backgroundElement }]}>{label}</Text>
        </Pressable>

    );
}

const styles = StyleSheet.create({
    card: {
        alignItems: "center",
        gap: 14,
        paddingVertical: 26,
        paddingHorizontal: 20,
        borderRadius: 18,
        borderWidth: 1,
        shadowOpacity: 0.18,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 4,
    },
    label: { fontFamily: FontFamily.semiBold, fontSize: 17, textAlign: "center" },
});
