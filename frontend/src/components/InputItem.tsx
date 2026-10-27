import { View, StyleSheet, TextInputProps, ViewStyle, StyleProp } from "react-native";
import { Text, TextInput } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";
import { FontAwesome6 } from "@expo/vector-icons";

interface InputItemProps extends TextInputProps {
    icon?: string;
    error?: string;
    touched?: boolean;
    label?: string;
    containerStyle?: StyleProp<ViewStyle>;
}

export function InputItem({ label, containerStyle, icon, error, touched, ...inputProps }: InputItemProps) {
    const theme = useTheme();
    const hasError = touched && !!error;

    return (
        <View style={[styles.container, containerStyle, { backgroundColor: theme.background, gap: 10}]}>
            <View style={[styles.item, hasError && styles.inputError, {borderColor: theme.backgroundElement, backgroundColor: theme.background, flexDirection: "row", alignItems: "center", justifyContent: "space-between"}]}>
                {label && <Text style={{color: theme.text}}>{label}</Text>}
                <TextInput
                    style={{flex: 1, color: theme.text, textAlign: "center"}}
                    placeholderTextColor={theme.placeholder}
                    {...inputProps}
                />
                {icon && (
                    <View style={[{backgroundColor: theme.background, padding: 2, paddingEnd: 10,  borderRadius: 18}]}>
                        <FontAwesome6 name={icon} size={20} color={theme.backgroundElement}/>
                    </View>
                )}
            </View>
            {hasError && <Text style={styles.error}>{error}</Text>}
        </View>
    )
}

const styles = StyleSheet.create({
    item: { padding: 2, borderRadius: 20, alignItems:"center", borderWidth: 1 },
    container: { marginBottom: 20 },
    inputError: { borderColor: "red" },
    error: { color: "red", fontSize: 12, marginTop: 4 },
})