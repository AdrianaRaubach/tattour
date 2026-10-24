import { useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { LeafletMap, type LeafletMapHandle, type MapBounds } from "@/components/LeafletMap";
import { api, ApiError, type StudioOnMap } from "@/services/api";

type NominatimResult = {
  boundingbox: [string, string, string, string];
  address: {
    city?: string;
    town?: string;
    municipality?: string;
    "ISO3166-2-lvl4"?: string;
  };
};

type CitySearchResult = { bounds: MapBounds; city: string; state?: string };

async function searchCity(city: string): Promise<CitySearchResult | null> {
  const params = new URLSearchParams({ city, country: "Brasil", format: "json", limit: "1", addressdetails: "1" });
  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
    headers: { "User-Agent": "Tattour/1.0" },
  });
  const [result]: NominatimResult[] = await response.json();
  if (!result) return null;

  const [south, north, west, east] = result.boundingbox.map(Number);
  const { address } = result;
  return {
    bounds: { south, north, west, east },
    city: address.city ?? address.town ?? address.municipality ?? city,
    state: address["ISO3166-2-lvl4"]?.split("-")[1],
  };
}

export default function ExploreScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const mapRef = useRef<LeafletMapHandle>(null);
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [studios, setStudios] = useState<StudioOnMap[]>([]);
  const [selectedStudio, setSelectedStudio] = useState<StudioOnMap | null>(null);

  async function handleSearch() {
    if (!city.trim() || !session) return;

    setLoading(true);
    setStatus(null);
    setSelectedStudio(null);
    try {
      const result = await searchCity(city.trim());
      if (!result) {
        setStatus("Cidade não encontrada");
        return;
      }
      mapRef.current?.fitBounds(result.bounds);

      const today = new Date().toISOString().slice(0, 10);
      const found = await api.listStudiosOnMap(session.token, { city: result.city, state: result.state, startDate: today });
      setStudios(found);
      mapRef.current?.setMarkers(
        found.map((studio) => ({ id: studio.id, latitude: studio.latitude, longitude: studio.longitude, count: studio.vacanciesCount }))
      );
      if (found.length === 0) setStatus("Nenhuma vaga disponível nessa cidade");
    } catch (error) {
      setStatus(error instanceof ApiError ? error.message : "Erro ao buscar a cidade");
    } finally {
      setLoading(false);
    }
  }

  function handleMarkerPress(id: string) {
    setSelectedStudio(studios.find((studio) => studio.id === id) ?? null);
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={[styles.mapContainer, { borderColor: theme.backgroundElement }]}>
        <LeafletMap
          ref={mapRef}
          initialCenter={{ latitude: -30.0346, longitude: -51.2177 }}
          initialZoom={6}
          onMarkerPress={handleMarkerPress}
        />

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

        {selectedStudio && (
          <View style={[styles.studioCard, { backgroundColor: theme.backgroundCard, borderColor: theme.backgroundElement }]}>
            <View style={styles.studioCardHeader}>
              <Text style={{ color: theme.text, fontWeight: "700", fontSize: 16, flex: 1 }} numberOfLines={1}>
                {selectedStudio.tattooStudioName}
              </Text>
              <Pressable onPress={() => setSelectedStudio(null)} hitSlop={8}>
                <FontAwesome6 name="xmark" size={16} color={theme.textSecondary} />
              </Pressable>
            </View>
            <View style={styles.row}>
              <FontAwesome6 name="location-pin" size={12} color={theme.textSecondary} />
              <Text style={{ color: theme.textSecondary, fontSize: 14 }} numberOfLines={1}>
                {`${selectedStudio.address.street}, ${selectedStudio.address.number} - ${selectedStudio.address.neighborhood}`}
              </Text>
            </View>
            <Text style={{ color: theme.backgroundElement, fontWeight: "600", fontSize: 14 }}>
              {selectedStudio.vacanciesCount} {selectedStudio.vacanciesCount === 1 ? "vaga disponível" : "vagas disponíveis"}
            </Text>
          </View>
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
  studioCard: {
    position: "absolute", left: 12, right: 12, bottom: 12,
    padding: 16, gap: 6, borderRadius: 18, borderWidth: 1,
  },
  studioCardHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 6 },
});
