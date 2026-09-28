import { View, Text, TextInput, StyleSheet, TextInputProps } from "react-native";
import { useTheme } from "@/hooks/use-theme";

interface FormInputProps extends TextInputProps {
    label: string;
    error?: string;
    touched?: boolean;
}

export function FormInput({ label, error, touched, style, ...inputProps }: FormInputProps) {
    const theme = useTheme();
    const hasError = touched && !!error;

    return (
        <View style={[styles.container, { backgroundColor: theme.background}]}>
            <Text style={[styles.label, { color: theme.text, fontSize: 14}]}>{label.toLocaleUpperCase()}</Text>
            <TextInput
                style={[styles.input, hasError && styles.inputError, style, { backgroundColor: theme.backgroundInput, color: theme.textInput}]}
                placeholderTextColor={theme.placeholder}
                {...inputProps}
            />
            {hasError && <Text style={styles.error}>{error}</Text>}
        </View>
    )
}

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 6 },
  input: { borderWidth: 2, borderColor: "#A4ABB8", borderRadius: 15, padding: 15 },
  inputError: { borderColor: "red" },
  error: { color: "red", fontSize: 12, marginTop: 4 },
})