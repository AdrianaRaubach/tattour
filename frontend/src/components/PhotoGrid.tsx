import { useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { Image } from "expo-image";
import { FontAwesome6 } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";

export type GridPhoto = { key: string; uri: string };

interface PhotoGridProps {
  photos: GridPhoto[];
  onLongPressPhoto?: (photo: GridPhoto) => void;
}

function PhotoViewer({ photos, startIndex, onClose }: { photos: GridPhoto[]; startIndex: number; onClose: () => void }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(startIndex);

  return (
    <Modal visible animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={styles.viewer}>
        <FlatList
          data={photos}
          horizontal
          pagingEnabled
          initialScrollIndex={startIndex}
          getItemLayout={(_, itemIndex) => ({ length: width, offset: width * itemIndex, index: itemIndex })}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(photo) => photo.key}
          onMomentumScrollEnd={(event) => setIndex(Math.round(event.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => (
            <Image source={{ uri: item.uri }} style={{ width, height }} contentFit="contain" transition={150} />
          )}
        />
        <View style={[styles.viewerBar, { top: insets.top + 8 }]}>
          <Text style={styles.counter}>{`${index + 1} / ${photos.length}`}</Text>
          <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="Fechar" style={styles.close}>
            <FontAwesome6 name="xmark" size={20} color="#ffffff" />
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

export function PhotoGrid({ photos, onLongPressPhoto }: PhotoGridProps) {
  const theme = useTheme();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [first, ...rest] = photos;
  if (!first) return null;

  const renderPhoto = (photo: GridPhoto, index: number, style: object) => (
    <Pressable
      key={photo.key}
      onPress={() => setOpenIndex(index)}
      onLongPress={onLongPressPhoto ? () => onLongPressPhoto(photo) : undefined}
      style={[styles.photo, style, { backgroundColor: theme.backgroundInput }]}
    >
      <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
    </Pressable>
  );

  return (
    <View style={styles.container}>
      {renderPhoto(first, 0, styles.large)}
      <View style={styles.grid}>{rest.map((photo, index) => renderPhoto(photo, index + 1, styles.small))}</View>
      {openIndex !== null && <PhotoViewer photos={photos} startIndex={openIndex} onClose={() => setOpenIndex(null)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  photo: { borderRadius: 14, overflow: "hidden" },
  large: { height: 160 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10 },
  small: { width: "48.5%", height: 110 },
  viewer: { flex: 1, backgroundColor: "#000000" },
  viewerBar: { position: "absolute", left: 16, right: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  counter: { color: "#ffffff", fontSize: 15, fontWeight: "600" },
  close: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: "#00000088" },
});
