import type { ReactNode, RefObject } from "react";
import { Pressable, ScrollView, StyleSheet, useColorScheme, View } from "react-native";
import { BlurView } from "expo-blur";
import { FontAwesome6 } from "@expo/vector-icons";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";

interface GlassModalProps {
    title: string;
    blurTarget: RefObject<View | null>;
    onClose: () => void;
    children: ReactNode;
}

export function GlassModal({ title, blurTarget, onClose, children }: GlassModalProps) {
    const theme = useTheme();
    const scheme = useColorScheme();

    return (
        <View style={StyleSheet.absoluteFill}>
            <BlurView
                blurTarget={blurTarget}
                blurMethod="dimezisBlurViewSdk31Plus"
                intensity={scheme === "dark" ? 35 : 60}
                tint={scheme === "dark" ? "dark" : "light"}
                style={StyleSheet.absoluteFill}
            />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.panelGlass }]} />
            <ScrollView
                contentContainerStyle={styles.scroll}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Fechar">
                    <Pressable
                        onPress={() => {}}
                        style={[styles.sheet, { backgroundColor: theme.background, borderColor: theme.backgroundSelected, shadowColor: theme.backgroundElement }]}
                    >
                        <View style={[styles.header, { backgroundColor: theme.backgroundSelected }]}>
                            <Text style={[styles.title, { color: theme.textBtn }]} numberOfLines={1}>{title}</Text>
                            <Pressable onPress={onClose} hitSlop={10} style={styles.close} accessibilityLabel="Fechar">
                                <FontAwesome6 name="xmark" size={20} color={theme.textBtn} />
                            </Pressable>
                        </View>
                        <View style={styles.body}>{children}</View>
                    </Pressable>
                </Pressable>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    scroll: { flexGrow: 1 },
    backdrop: { flexGrow: 1, paddingTop: 72, paddingHorizontal: 24, paddingBottom: 24 },
    sheet: {
        borderWidth: 1,
        borderRadius: 24,
        overflow: "hidden",
        shadowOpacity: 0.2,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 6,
    },
    header: { height: 56, alignItems: "center", justifyContent: "center" },
    title: { fontSize: 22, fontWeight: "400", paddingHorizontal: 56 },
    close: { position: "absolute", right: 18 },
    body: { padding: 18, gap: 10 },
})
