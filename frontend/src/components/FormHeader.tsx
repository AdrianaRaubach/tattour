import { FontAwesome6 } from "@expo/vector-icons";
import { View, StyleSheet } from "react-native";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";

type FormHeaderProps = {
  title?: string;
  description: string;
}

export function FormHeader({ title, description }: FormHeaderProps) {
  const theme = useTheme();
  return (
    <View style={styles.container}>
        <View style={[{backgroundColor: theme.backgroundElement, padding: 16, borderRadius: 18}]}>
            <FontAwesome6 name="user-plus" size={22} color="#ffffff" />
        </View>
        {title && <Text style={[{color: theme.text, fontSize: 25}]}>{title}</Text>}
        <Text style={[{color: theme.text, fontSize: 16, fontWeight: "200"}]}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24, gap: 8 },
})