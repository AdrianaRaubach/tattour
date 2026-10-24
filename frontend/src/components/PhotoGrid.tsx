import { Pressable, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { useTheme } from "@/hooks/use-theme";

export type GridPhoto = { key: string; uri: string };

interface PhotoGridProps {
  photos: GridPhoto[];
  onLongPressPhoto?: (photo: GridPhoto) => void;
}

export function PhotoGrid({ photos, onLongPressPhoto }: PhotoGridProps) {
  const theme = useTheme();
  const [first, ...rest] = photos;
  if (!first) return null;

  const renderPhoto = (photo: GridPhoto, style: object) => (
    <Pressable
      key={photo.key}
      onLongPress={onLongPressPhoto ? () => onLongPressPhoto(photo) : undefined}
      style={[styles.photo, style, { backgroundColor: theme.backgroundInput }]}
    >
      <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
    </Pressable>
  );

  return (
    <View style={styles.container}>
      {renderPhoto(first, styles.large)}
      <View style={styles.grid}>{rest.map((photo) => renderPhoto(photo, styles.small))}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  photo: { borderRadius: 14, overflow: "hidden" },
  large: { height: 160 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10 },
  small: { width: "48.5%", height: 110 },
});
