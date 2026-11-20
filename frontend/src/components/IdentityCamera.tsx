import { useRef, useState } from "react";
import { ActivityIndicator, Linking, Pressable, StyleSheet, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Text } from "@/components/AppText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/use-theme";
import { toSelfie } from "@/utils/photos";
import type { PhotoUpload } from "@/services/api";

interface IdentityCameraProps {
    instruction: string;
    hint?: string;
    onCapture: (photo: PhotoUpload) => void;
}

export function IdentityCamera({ instruction, hint, onCapture }: IdentityCameraProps) {
    const theme = useTheme();
    const [permission, requestPermission] = useCameraPermissions();
    const cameraRef = useRef<CameraView>(null);
    const [ready, setReady] = useState(false);
    const [capturing, setCapturing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!permission) {
        return <ActivityIndicator color={theme.backgroundElement} style={styles.loading} />;
    }

    if (!permission.granted) {
        return (
            <View style={styles.permission}>
                <Text style={[styles.instruction, { color: theme.textStrong }]}>Precisamos da câmera</Text>
                <Text style={{ color: theme.textSecondary, textAlign: "center", lineHeight: 20 }}>
                    A câmera é usada somente para confirmar que é você. As fotos não ficam salvas no aparelho nem no servidor.
                </Text>
                {permission.canAskAgain ? (
                    <Button label="Permitir câmera" onPress={requestPermission} />
                ) : (
                    <Button label="Abrir configurações" onPress={() => Linking.openSettings()} />
                )}
            </View>
        );
    }

    async function capture() {
        if (!ready || capturing) return;
        setCapturing(true);
        setError(null);
        try {
            const picture = await cameraRef.current?.takePictureAsync({ quality: 0.8 });
            if (!picture) throw new Error("Sem foto");
            onCapture(await toSelfie(picture.uri, picture.width));
        } catch {
            setError("Não foi possível tirar a foto. Tente novamente.");
        } finally {
            setCapturing(false);
        }
    }

    return (
        <View style={styles.container}>
            <Text style={[styles.instruction, { color: theme.textStrong }]}>{instruction}</Text>
            {hint && <Text style={{ color: theme.textSecondary, textAlign: "center", lineHeight: 20 }}>{hint}</Text>}

            <View style={[styles.frame, { borderColor: theme.backgroundElement }]}>
                <CameraView
                    ref={cameraRef}
                    style={StyleSheet.absoluteFill}
                    facing="front"
                    onCameraReady={() => setReady(true)}
                />
                <View pointerEvents="none" style={styles.guide} />
            </View>

            {error && <Text style={{ color: "red", textAlign: "center" }}>{error}</Text>}

            <Pressable
                onPress={capture}
                disabled={!ready || capturing}
                style={[styles.shutter, { borderColor: theme.backgroundElement, opacity: ready && !capturing ? 1 : 0.5 }]}
                accessibilityLabel="Tirar foto"
            >
                {capturing
                    ? <ActivityIndicator color={theme.backgroundElement} />
                    : <View style={[styles.shutterInner, { backgroundColor: theme.backgroundElement }]} />}
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { alignItems: "center", gap: 14 },
    loading: { marginVertical: 40 },
    permission: { alignItems: "stretch", gap: 14, paddingVertical: 20 },
    instruction: { fontSize: 18, fontWeight: "600", textAlign: "center" },
    frame: { alignSelf: "stretch", aspectRatio: 3 / 4, borderRadius: 24, borderWidth: 2, overflow: "hidden", backgroundColor: "#000000" },
    guide: {
        position: "absolute",
        alignSelf: "center",
        top: "10%",
        width: "62%",
        aspectRatio: 0.78,
        borderRadius: 999,
        borderWidth: 3,
        borderColor: "rgba(255,255,255,0.8)",
    },
    shutter: { width: 72, height: 72, borderRadius: 36, borderWidth: 3, alignItems: "center", justifyContent: "center" },
    shutterInner: { width: 52, height: 52, borderRadius: 26 },
})
