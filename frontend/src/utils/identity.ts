import { Alert } from "react-native";
import { router } from "expo-router";
import { ApiError } from "@/services/api";

export function isIdentityRequired(error: unknown): boolean {
    return error instanceof ApiError && error.code === "IDENTITY_NOT_VERIFIED";
}

export function promptIdentityVerification(message = "Para continuar, verifique a sua identidade. Leva poucos minutos."): void {
    Alert.alert("Verificação de identidade", message, [
        { text: "Agora não", style: "cancel" },
        { text: "Verificar agora", onPress: () => router.push("/verify") },
    ]);
}
