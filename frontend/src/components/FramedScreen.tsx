import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { ScreenHeader } from "@/components/ScreenHeader";
import { useTheme } from "@/hooks/use-theme";

export function FramedScreen({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={[styles.frame, { borderColor: theme.backgroundElement }]}>
        <ScreenHeader title={title} />
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  frame: { flex: 1, borderWidth: 1, borderRadius: 24, overflow: "hidden" },
});
