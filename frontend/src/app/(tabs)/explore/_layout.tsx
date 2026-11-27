import { Stack } from "expo-router";
import { View } from "react-native";
import { useTheme } from "@/hooks/use-theme";

export const unstable_settings = {
  initialRouteName: "index",
};

export default function ExploreLayout() {
  const theme = useTheme();
  return (
    <View style={[{ flex: 1, backgroundColor: theme.background }]}>
      <Stack screenOptions={{ headerShown: false }} />
    </View>
  );
}
