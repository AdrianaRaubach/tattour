import { Pressable, StyleSheet } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { useTheme } from "@/hooks/use-theme";

interface FavoriteButtonProps {
  favorited: boolean;
  onPress: () => void;
  size?: number;
}

export function FavoriteButton({ favorited, onPress, size = 14 }: FavoriteButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      style={[styles.button, { backgroundColor: theme.background }]}
      accessibilityRole="button"
      accessibilityLabel={favorited ? "Remover dos favoritos" : "Adicionar aos favoritos"}
    >
      <FontAwesome6 name="heart" solid={favorited} size={size} color={theme.backgroundElement} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { padding: 6, borderRadius: 20 },
});
