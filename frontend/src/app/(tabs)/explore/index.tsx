import { useRef, useState, type ReactNode, type RefObject } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, useColorScheme, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Text, TextInput } from "@/components/AppText";
import { router } from "expo-router";
import { BlurTargetView, BlurView } from "expo-blur";
import { FontAwesome6 } from "@expo/vector-icons";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { useToggleFavorite } from "@/hooks/use-toggle-favorite";
import { LeafletMap, type LeafletMapHandle, type MapBounds } from "@/components/LeafletMap";
import { StudioListCard } from "@/components/StudioListCard";
import { StudioFiltersForm, EMPTY_FILTER_VALUES, toApiFilters, type StudioFilterValues } from "@/components/StudioFiltersForm";
import { api, ApiError, type StudioSearchResult } from "@/services/api";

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

type Panel = "map" | "list" | "filters";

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

function markerLabel(studio: StudioSearchResult): string {
  if (studio.minDailyRate != null) return `R$ ${studio.minDailyRate}`;
  if (studio.minPercentageValue != null) return `${studio.minPercentageValue}%`;
  return studio.tattooStudioName;
}

interface MapPanelProps {
  title: string;
  blurTarget: RefObject<View | null>;
  onClose: () => void;
  children: ReactNode;
}

// Painel com efeito de vidro: o mapa aparece desfocado por trás.
function MapPanel({ title, blurTarget, onClose, children }: MapPanelProps) {
  const theme = useTheme();
  const scheme = useColorScheme();
  return (
    <View style={styles.panel}>
      <BlurView
        blurTarget={blurTarget}
        blurMethod="dimezisBlurViewSdk31Plus"
        intensity={scheme === "dark" ? 35 : 60}
        tint={scheme === "dark" ? "dark" : "light"}
        style={StyleSheet.absoluteFill}
      />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.panelGlass }]} />
      <View style={[styles.panelHeader, { backgroundColor: `${theme.backgroundElement}E6` }]}>
        <Text style={[styles.panelTitle, { color: theme.textBtn }]} numberOfLines={1}>{title}</Text>
        <Pressable onPress={onClose} hitSlop={8} style={styles.panelClose}>
          <FontAwesome6 name="xmark" size={20} color={theme.textBtn} />
        </Pressable>
      </View>
      {children}
    </View>
  );
}

export default function ExploreScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const mapRef = useRef<LeafletMapHandle>(null);
  const blurTarget = useRef<View | null>(null);
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [studios, setStudios] = useState<StudioSearchResult[]>([]);
  const [panel, setPanel] = useState<Panel>("map");
  const [region, setRegion] = useState<CitySearchResult | null>(null);
  const [filterValues, setFilterValues] = useState<StudioFilterValues>(EMPTY_FILTER_VALUES);
  const toggleFavorite = useToggleFavorite();

  async function fetchStudios(target: CitySearchResult, values: StudioFilterValues) {
    if (!session) return;

    setLoading(true);
    setStatus(null);
    try {
      const found = await api.searchStudios(session.token, { ...toApiFilters(values), city: target.city, state: target.state });
      setStudios(found);
      mapRef.current?.setMarkers(
        found
          .filter((studio) => studio.latitude != null && studio.longitude != null)
          .map((studio) => ({ id: studio.id, latitude: studio.latitude!, longitude: studio.longitude!, label: markerLabel(studio) }))
      );
      if (found.length === 0) setStatus("Nenhum estúdio encontrado com esses filtros");
    } catch (error) {
      setStatus(error instanceof ApiError ? error.message : "Erro ao buscar os estúdios");
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch() {
    if (!city.trim()) return;

    setLoading(true);
    setStatus(null);
    try {
      const result = await searchCity(city.trim());
      if (!result) {
        setStatus("Cidade não encontrada");
        setLoading(false);
        return;
      }
      setRegion(result);
      mapRef.current?.fitBounds(result.bounds);
      await fetchStudios(result, filterValues);
    } catch {
      setStatus("Erro ao buscar a cidade");
      setLoading(false);
    }
  }

  function handleApplyFilters(values: StudioFilterValues) {
    setFilterValues(values);
    setPanel("map");
    if (!region) {
      setStatus("Busque uma cidade para aplicar os filtros");
      return;
    }
    fetchStudios(region, values);
  }

  function togglePanel(target: Exclude<Panel, "map">) {
    setPanel((current) => (current === target ? "map" : target));
  }

  function setFavorited(id: string, favorited: boolean) {
    setStudios((current) => current.map((studio) => (studio.id === id ? { ...studio, favorited } : studio)));
  }

  async function handleToggleFavorite(studio: StudioSearchResult) {
    setFavorited(studio.id, !studio.favorited);
    setFavorited(studio.id, await toggleFavorite(studio.id, studio.favorited));
  }

  function openStudio(id: string) {
    router.push({ pathname: "/explore/studio/[id]", params: { id } });
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={[styles.mapContainer, { borderColor: theme.backgroundElement }]}>
        <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill}>
          <LeafletMap
            ref={mapRef}
            initialCenter={{ latitude: -30.0346, longitude: -51.2177 }}
            initialZoom={6}
            onMarkerPress={openStudio}
          />
        </BlurTargetView>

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

        {status && panel === "map" && (
          <Text style={[styles.status, { backgroundColor: theme.backgroundCard, color: theme.text }]}>{status}</Text>
        )}

        {panel === "list" && (
          <MapPanel title="Estúdios" blurTarget={blurTarget} onClose={() => setPanel("map")}>
            <FlatList
              data={studios}
              keyExtractor={(studio) => studio.id}
              contentContainerStyle={styles.panelContent}
              ListEmptyComponent={
                <Text style={{ color: theme.textSecondary, textAlign: "center" }}>
                  Busque uma cidade para ver os estúdios
                </Text>
              }
              renderItem={({ item }) => (
                <StudioListCard
                  studio={item}
                  onPress={() => openStudio(item.id)}
                  onToggleFavorite={session?.tattooArtistId ? () => handleToggleFavorite(item) : undefined}
                />
              )}
            />
          </MapPanel>
        )}

        {panel === "filters" && (
          <MapPanel title="Filtros" blurTarget={blurTarget} onClose={() => setPanel("map")}>
            <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.panelContent}>
              <StudioFiltersForm initialValues={filterValues} onSubmit={handleApplyFilters} />
            </KeyboardAwareScrollView>
          </MapPanel>
        )}

        <View style={styles.actions}>
          <Pressable
            onPress={() => togglePanel("list")}
            style={[styles.actionButton, { backgroundColor: theme.backgroundElement }]}
            accessibilityLabel={panel === "list" ? "Ver mapa" : "Ver lista de estúdios"}
          >
            <FontAwesome6 name={panel === "list" ? "map-location-dot" : "list"} size={20} color={theme.textBtn} />
          </Pressable>
          <Pressable
            onPress={() => togglePanel("filters")}
            style={[styles.actionButton, { backgroundColor: theme.backgroundElement }]}
            accessibilityLabel="Filtros"
          >
            <FontAwesome6 name="sliders" size={20} color={theme.textBtn} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  mapContainer: { flex: 1, borderRadius: 24, borderWidth: 1, overflow: "hidden" },
  searchBar: {
    position: "absolute", top: 12, left: 12, right: 12, zIndex: 2,
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, height: 44, borderRadius: 22, borderWidth: 1,
  },
  input: { flex: 1, fontSize: 14 },
  status: {
    position: "absolute", top: 64, alignSelf: "center",
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, overflow: "hidden",
  },
  panel: { position: "absolute", top: 64, left: 0, right: 0, bottom: 0, borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: "hidden" },
  panelHeader: { height: 52, alignItems: "center", justifyContent: "center" },
  panelTitle: { fontSize: 18, fontWeight: "500", paddingHorizontal: 48 },
  panelClose: { position: "absolute", right: 16 },
  panelContent: { padding: 12, gap: 12, paddingBottom: 80 },
  actions: { position: "absolute", right: 12, bottom: 12, flexDirection: "row", gap: 10, zIndex: 3 },
  actionButton: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
});
