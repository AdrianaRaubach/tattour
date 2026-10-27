import { Pressable, StyleSheet } from "react-native";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";

export interface SelectItemProps {
    label: string;
    selected?: boolean;
    onPress: () => void;
}

export function SelectItem({ label, onPress, selected }: SelectItemProps) {
    const theme = useTheme();
    return (
        <Pressable
            onPress={onPress}
            style={[styles.item,{borderColor: theme.backgroundElement}, selected?{ backgroundColor: theme.backgroundSelected, } : {backgroundColor: theme.background}]}
        >
            <Text style={[selected? {color: theme.textSelected, fontWeight:"700"} : {color: theme.text, fontWeight:"700"} ]}>{label}</Text>
        </Pressable>

    );
}

const styles = StyleSheet.create({
    item: { padding: 12, borderRadius: 20, alignItems:"center", borderWidth: 1, width: "48%" },
});