import { View, StyleSheet } from "react-native";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";
import { FontFamily } from "@/constants/theme";
import { BrushStroke } from "@/components/BrushStroke";

export function Header() {
  const theme = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.logo, { color: theme.backgroundElement }]}>Tattour</Text>
      <Text style={[styles.tagline, { color: theme.textSecondary }]}>seu aplicativo de guest</Text>
      <BrushStroke flip style={styles.stroke} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 30, paddingTop: 15, paddingBottom: 10 },
  logo: { fontFamily: FontFamily.logo, fontSize: 55, lineHeight: 56, paddingBottom: 5 },
  tagline: { fontFamily: FontFamily.regular, fontSize: 13, marginTop: -15, marginLeft: 34 },
  stroke: { width: "78%", marginTop: 4 },
})
