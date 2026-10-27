import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import { router } from "expo-router";
import { FontAwesome6 } from "@expo/vector-icons";
import { useTheme } from "@/hooks/use-theme";

export function ScreenHeader({ title, right }: { title: string; right?: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={[styles.header, { backgroundColor: theme.backgroundElement }]}>
      <Pressable onPress={() => router.back()} hitSlop={8} accessibilityLabel="Voltar">
        <FontAwesome6 name="arrow-left" size={20} color={theme.textBtn} />
      </Pressable>
      <Text style={[styles.title, { color: theme.textBtn }]} numberOfLines={1}>{title}</Text>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 16, paddingHorizontal: 18, height: 56, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  title: { fontSize: 20, fontWeight: "500", flex: 1 },
});
