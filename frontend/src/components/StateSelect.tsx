import { useEffect, useState } from "react";
import { View, Pressable, Modal, FlatList, StyleSheet, ActivityIndicator, ViewStyle, StyleProp } from "react-native";
import { Text } from "@/components/AppText";
import { FontAwesome6 } from "@expo/vector-icons";
import { useTheme } from "@/hooks/use-theme";
import { fetchStates, type State } from "@/services/address";

interface StateSelectProps {
    label: string;
    value: string;
    onChange: (uf: string) => void;
    onBlur?: () => void;
    error?: string;
    touched?: boolean;
    containerStyle?: StyleProp<ViewStyle>;
}

export function StateSelect({ label, value, onChange, onBlur, error, touched, containerStyle }: StateSelectProps) {
    const theme = useTheme();
    const [states, setStates] = useState<State[]>([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const hasError = touched && !!error;

    useEffect(() => {
        fetchStates()
            .then(setStates)
            .catch(() => setStates([]))
            .finally(() => setLoading(false));
    }, []);

    function close() {
        setOpen(false);
        onBlur?.();
    }

    return (
        <View style={[styles.container, containerStyle, { backgroundColor: theme.background }]}>
            <Text style={[styles.label, { color: theme.text, fontSize: 14}]}>{label.toLocaleUpperCase()}</Text>
            <Pressable
                onPress={() => setOpen(true)}
                style={[styles.input, hasError && styles.inputError, { backgroundColor: theme.backgroundInput }]}
            >
                <Text style={{ color: value ? theme.textInput : theme.placeholder }}>{value || "UF"}</Text>
                <FontAwesome6 name="chevron-down" size={12} color={theme.placeholder} />
            </Pressable>
            {hasError && <Text style={styles.error}>{error}</Text>}

            <Modal visible={open} transparent animationType="slide" onRequestClose={close}>
                <Pressable style={styles.backdrop} onPress={close} />
                <View style={[styles.sheet, { backgroundColor: theme.background }]}>
                    <Text style={[styles.title, { color: theme.text }]}>Selecione o estado</Text>
                    {loading ? (
                        <ActivityIndicator style={{ margin: 24 }} />
                    ) : (
                        <FlatList
                            data={states}
                            keyExtractor={(item) => item.uf}
                            ListEmptyComponent={
                                <Text style={{ color: theme.text, textAlign: "center", margin: 24 }}>
                                    Não foi possível carregar os estados.
                                </Text>
                            }
                            renderItem={({ item }) => {
                                const selected = item.uf === value;
                                return (
                                    <Pressable
                                        onPress={() => {
                                            onChange(item.uf);
                                            close();
                                        }}
                                        style={[styles.option, selected && { backgroundColor: theme.backgroundSelected }]}
                                    >
                                        <Text style={{ color: selected ? theme.textSelected : theme.text, fontWeight: "600" }}>
                                            {item.name} ({item.uf})
                                        </Text>
                                    </Pressable>
                                );
                            }}
                        />
                    )}
                </View>
            </Modal>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { marginBottom: 20 },
    label: { fontSize: 14, fontWeight: "400", marginBottom: 6 },
    input: { borderWidth: 2, borderColor: "#A4ABB8", borderRadius: 15, padding: 15, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    inputError: { borderColor: "red" },
    error: { color: "red", fontSize: 12, marginTop: 4 },
    backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)" },
    sheet: { maxHeight: "60%", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16 },
    title: { fontSize: 16, fontWeight: "700", marginBottom: 8, textAlign: "center" },
    option: { padding: 14, borderRadius: 12 },
})
