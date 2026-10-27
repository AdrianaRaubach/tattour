import { Pressable, StyleSheet } from "react-native";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";

interface ButtonProps {
    label: string;
    disabled?: boolean;
    onPress: () => void;
}

export function Button({ label, onPress, disabled }: ButtonProps) {
    const theme = useTheme();
    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            style={[styles.button, { backgroundColor: theme.backgroundElement }]}
        >
            <Text style={[{ color: theme.textBtn, fontWeight:"700"  }]}>{label}</Text>
        </Pressable>

    );
}

const styles = StyleSheet.create({
    button: { padding: 15, borderRadius: 15, alignItems:"center"},
});