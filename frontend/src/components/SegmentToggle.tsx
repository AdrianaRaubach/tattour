import { View, Pressable, StyleSheet } from "react-native";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";

type SegmentedToggleOption = { label: string; value: string };

interface SegmentedToggleProps {
    label?: string;
    options: SegmentedToggleOption[];
    value: string;
    onChange: (value: string) => void;
}

export function SegmentedToggle({ label, options, value, onChange }: SegmentedToggleProps) {
    const theme = useTheme();

    return (
        <View style={styles.container}>
            {label && (
                <Text style={[styles.label, { color: theme.text }]}>{label.toLocaleUpperCase()}</Text>
            )}
            <View style={styles.track}>
                {options.map((option) => {
                    const selected = option.value === value;
                    return (
                        <Pressable
                            key={option.value}
                            onPress={() => onChange(option.value)}
                            style={[styles.segment, selected && { backgroundColor: theme.backgroundElement }]}
                        >
                            <Text style={[styles.segmentText, { color: selected ? "#ffffff" : theme.text }]}>
                                {option.label}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { marginBottom: 20 },
    label: { fontSize: 14, fontWeight: "400", marginBottom: 6 },
    track: {
        flexDirection: "row",
        borderWidth: 2,
        borderColor: "#A4ABB8",
        borderRadius: 30,
        padding: 4,
    },
    segment: {
        flex: 1,
        borderRadius: 26,
        paddingVertical: 14,
        alignItems: "center",
    },
    segmentText: { fontWeight: "600" },
});
