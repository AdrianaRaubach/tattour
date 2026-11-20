import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { FontAwesome6 } from "@expo/vector-icons";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";
import { useIdentity } from "@/hooks/use-identity";

export function IdentityBanner() {
    const theme = useTheme();
    const { status, verified } = useIdentity();

    if (!status || verified) return null;

    return (
        <Pressable
            onPress={() => router.push("/verify")}
            style={[styles.banner, { backgroundColor: `${theme.backgroundSelected}26`, borderColor: `${theme.backgroundSelected}66` }]}
            accessibilityRole="button"
        >
            <FontAwesome6 name="user-clock" size={22} color={theme.backgroundElement} />
            <View style={styles.texts}>
                <Text style={{ color: theme.textStrong, fontWeight: "600", fontSize: 14 }}>Verifique a sua identidade</Text>
                <Text style={{ color: theme.textSecondary, fontSize: 12 }}>É necessário para solicitar reservas.</Text>
            </View>
            <FontAwesome6 name="chevron-right" size={14} color={theme.backgroundElement} />
        </Pressable>
    )
}

const styles = StyleSheet.create({
    banner: { flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14 },
    texts: { flex: 1, gap: 2 },
})
