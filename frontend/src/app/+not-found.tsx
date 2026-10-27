import { Link, Stack } from "expo-router";
import { View, StyleSheet } from "react-native";
import { Text } from "@/components/AppText";

export default function NotFoundScreen() {
    return (
        <>
            <Stack.Screen options={{ title: "Página não encontrada" }} />
            <View style={styles.container}>
                <Text>Essatela não existe</Text>
                <Link href="/">Voltar para o início</Link>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
});