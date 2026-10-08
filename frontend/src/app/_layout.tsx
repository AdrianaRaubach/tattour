import { PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { registerTranslation, pt } from "react-native-paper-dates";
import { Stack } from "expo-router";
import { AuthProvider } from "@/hooks/use-auth";

registerTranslation("pt", pt);

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <PaperProvider>
        <AuthProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </AuthProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
