import { StyleSheet, View } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";

interface VerifiedBadgeProps {
    compact?: boolean;
}

export function VerifiedBadge({ compact = false }: VerifiedBadgeProps) {
    const theme = useTheme();

    return (
        <View style={styles.container} accessibilityLabel="Identidade verificada">
            <FontAwesome6 name="circle-check" size={compact ? 13 : 15} color={theme.statusColorApproved} solid />
            {!compact && <Text style={[styles.label, { color: theme.statusColorApproved }]}>Identidade verificada</Text>}
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flexDirection: "row", alignItems: "center", gap: 5 },
    label: { fontSize: 12, fontWeight: "600" },
})
