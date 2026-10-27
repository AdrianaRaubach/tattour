import { View, StyleSheet } from "react-native";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";
import { BrushStroke } from "@/components/BrushStroke";
import { FontFamily } from "@/constants/theme";

// Versão grande do logo, usada nas telas de login e cadastro.
export function Logo() {
  const theme = useTheme();
  return (
    <View style={styles.container}>
      <BrushStroke style={styles.top} />
      <Text style={[styles.logo, { color: theme.backgroundElement }]}>Tattour</Text>
      <Text style={[styles.tagline, { color: theme.textSecondary }]}>seu aplicativo de guest</Text>
      <BrushStroke flip style={styles.bottom} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignSelf: "stretch", alignItems: "center" },
  top: { alignSelf: "flex-start", width: "68%" },
  bottom: { alignSelf: "flex-end", width: "55%", marginTop: 4 },
  logo: { fontFamily: FontFamily.logo, fontSize: 120, lineHeight: 108, marginTop: 4 },
  tagline: { fontFamily: FontFamily.regular, fontSize: 15, alignSelf: "flex-end", marginTop: -10, marginRight: 14 },
});
