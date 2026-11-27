import { useColorScheme } from "react-native";
import { MD3DarkTheme, MD3LightTheme, PaperProvider, configureFonts } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { registerTranslation, pt } from "react-native-paper-dates";
import { useEffect } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import { LoversQuarrel_400Regular } from "@expo-google-fonts/lovers-quarrel";
import {
  RedHatText_300Light,
  RedHatText_400Regular,
  RedHatText_500Medium,
  RedHatText_600SemiBold,
  RedHatText_700Bold,
} from "@expo-google-fonts/red-hat-text";
import { AuthProvider } from "@/hooks/use-auth";
import { IdentityProvider } from "@/hooks/use-identity";
import { FontFamily } from "@/constants/theme";

registerTranslation("pt", pt);

SplashScreen.preventAutoHideAsync();

const paperFonts = configureFonts({ config: { fontFamily: FontFamily.regular } });

export default function RootLayout() {
  const scheme = useColorScheme();
  const paperTheme = { ...(scheme === "dark" ? MD3DarkTheme : MD3LightTheme), fonts: paperFonts };
  const [fontsLoaded, fontsError] = useFonts({
    LoversQuarrel_400Regular,
    RedHatText_300Light,
    RedHatText_400Regular,
    RedHatText_500Medium,
    RedHatText_600SemiBold,
    RedHatText_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontsError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontsError]);

  if (!fontsLoaded && !fontsError) return null;

  return (
    <SafeAreaProvider>
      <KeyboardProvider>
        <PaperProvider theme={paperTheme}>
          <AuthProvider>
            <IdentityProvider>
              <Stack screenOptions={{ headerShown: false }} />
            </IdentityProvider>
          </AuthProvider>
        </PaperProvider>
      </KeyboardProvider>
    </SafeAreaProvider>
  );
}
