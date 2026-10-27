import { useState } from "react";
import { View, Pressable, StyleSheet, TextInputProps, ViewStyle, StyleProp } from "react-native";
import { Text, TextInput } from "@/components/AppText";
import { FontAwesome6 } from "@expo/vector-icons";
import { useTheme } from "@/hooks/use-theme";

interface FormInputProps extends TextInputProps {
    label: string;
    error?: string;
    touched?: boolean;
    containerStyle?: StyleProp<ViewStyle>;
}

export function FormInput({ label, error, touched, style, containerStyle, secureTextEntry, ...inputProps }: FormInputProps) {
    const theme = useTheme();
    const [hidden, setHidden] = useState(true);
    const hasError = touched && !!error;

    return (
        <View style={[styles.container, containerStyle, { backgroundColor: theme.background}]}>
            <Text style={[styles.label, { color: theme.text, fontSize: 14}]}>{label.toLocaleUpperCase()}</Text>
            <View>
                <TextInput
                    style={[styles.input, hasError && styles.inputError, secureTextEntry && styles.inputWithIcon, style, { backgroundColor: theme.backgroundInput, color: theme.textInput}]}
                    placeholderTextColor={theme.placeholder}
                    secureTextEntry={secureTextEntry && hidden}
                    {...inputProps}
                />
                {secureTextEntry && (
                    <Pressable style={styles.eye} onPress={() => setHidden(!hidden)} hitSlop={10}>
                        <FontAwesome6 name={hidden ? "eye" : "eye-slash"} size={18} color={theme.placeholder} />
                    </Pressable>
                )}
            </View>
            {hasError && <Text style={styles.error}>{error}</Text>}
        </View>
    )
}

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: "400", marginBottom: 6 },
  input: { borderWidth: 2, borderColor: "#A4ABB8", borderRadius: 15, padding: 15 },
  inputWithIcon: { paddingRight: 50 },
  inputError: { borderColor: "red" },
  error: { color: "red", fontSize: 12, marginTop: 4 },
  eye: { position: "absolute", right: 15, top: 0, bottom: 0, justifyContent: "center" },
})
