import { View, StyleSheet, Text } from "react-native";
import { useTheme } from "@/hooks/use-theme";

export function Header() {
  const theme = useTheme();
  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
        <Text style={[{color: theme.text, fontSize: 25}]}>Tattour</Text>
        <Text style={[{color: theme.text, fontSize: 16, fontWeight: "200"}]}>Seu aplicativo de guest</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: "center", alignItems: "center", gap: 3 },
})