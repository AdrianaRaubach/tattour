import { Link, Stack } from "expo-router";
import { View, Text, StyleSheet } from "react-native";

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