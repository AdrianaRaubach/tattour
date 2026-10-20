import { useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { useTheme } from "@/hooks/use-theme";
import { LeafletMap, type LeafletMapHandle, type MapBounds } from "@/components/LeafletMap";

type NominatimResult = {
  lat: string;
  lon: string;
  boundingbox: [string, string, string, string];
};

async function searchCity(city: string): Promise<MapBounds | null> {
  const params = new URLSearchParams({ city, country: "Brasil", format: "json", limit: "1" });
  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
    headers: { "User-Agent": "Tattour/1.0" },
  });
  const [result]: NominatimResult[] = await response.json();
  if (!result) return null;

  const [south, north, west, east] = result.boundingbox.map(Number);
  return { south, north, west, east };
}

export default function ExploreScreen() {
  const theme = useTheme();
  const mapRef = useRef<LeafletMapHandle>(null);
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function handleSearch() {
    if (!city.trim()) return;

    setLoading(true);
    setStatus(null);
    try {
      const bounds = await searchCity(city.trim());
      if (!bounds) {
        setStatus("Cidade não encontrada");
        return;
      }
      mapRef.current?.fitBounds(bounds);
    } catch {
      setStatus("Erro ao buscar a cidade");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={[styles.mapContainer, { borderColor: theme.backgroundElement }]}>
        <LeafletMap ref={mapRef} initialCenter={{ latitude: -30.0346, longitude: -51.2177 }} initialZoom={6} />

        <View style={[styles.searchBar, { backgroundColor: theme.backgroundCard, borderColor: theme.backgroundElement }]}>
          <TextInput
            value={city}
            onChangeText={setCity}
            onSubmitEditing={handleSearch}
            placeholder="Busca por cidade"
            placeholderTextColor={theme.textSecondary}
            returnKeyType="search"
            style={[styles.input, { color: theme.text, textAlign: "center" }]}
          />
          <Pressable onPress={handleSearch} hitSlop={8}>
            {loading
              ? <ActivityIndicator size="small" color={theme.backgroundElement} />
              : <FontAwesome6 name="magnifying-glass" size={18} color={theme.text} />}
          </Pressable>
        </View>

        {status && (
          <Text style={[styles.status, { backgroundColor: theme.backgroundCard, color: theme.text }]}>{status}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  mapContainer: { flex: 1, borderRadius: 24, borderWidth: 1, overflow: "hidden" },
  searchBar: {
    position: "absolute", top: 12, left: 12, right: 12,
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, height: 44, borderRadius: 22, borderWidth: 1,
  },
  input: { flex: 1, fontSize: 14 },
  status: {
    position: "absolute", top: 64, alignSelf: "center",
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, overflow: "hidden",
  },
});
