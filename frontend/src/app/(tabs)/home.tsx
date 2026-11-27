import React, { useCallback, useState } from 'react';
import { ScrollView, View, StyleSheet } from "react-native";
import { Text } from "@/components/AppText";
import { CardHome } from '@/components/CardHome';
import { router, useFocusEffect } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth"
import { Header } from '@/components/Header';
import { CarouselHome } from '@/components/CarouselHome';
import { api, ApiError, type StudioSearchResult } from '@/services/api';
import { useToggleFavorite } from '@/hooks/use-toggle-favorite';
import { FontFamily } from "@/constants/theme";
import { useIdentity } from "@/hooks/use-identity";
import { IdentityBanner } from "@/components/IdentityBanner";

export default function HomeScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const identity = useIdentity();
  const [regionStudios, setRegionStudios] = useState<StudioSearchResult[]>([]);
  const [favoriteStudios, setFavoriteStudios] = useState<StudioSearchResult[]>([]);
  const toggleFavorite = useToggleFavorite();
  const [status, setStaus] = useState<string | null>(null);
  const [region, setRegion] = useState<{ city:string; state: string} | null>(null);

  function formatRegion(city: string, state: string) {
    const formattedCity = city
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
    return `${formattedCity}, ${state.toUpperCase()}`;
  }

  useFocusEffect(useCallback(() => {
    if (!session?.tattooArtistId) return;

    api.getTattooArtist(session.token, session.tattooArtistId)
      .then(({ address }) => {
        setRegion({ city: address.city, state: address.state });
        return api.searchStudios(session.token, { city: address.city, state: address.state })
      })
      .then(setRegionStudios)
      .catch((error) => {
        setStaus(error instanceof ApiError ? error.message : "Erro de conexão")
      });

    api.listFavoriteStudios(session.token)
      .then(setFavoriteStudios)
      .catch(() => setFavoriteStudios([]));
  }, [session]))

  function applyFavorite(studio: StudioSearchResult, favorited: boolean) {
    setRegionStudios((current) => current.map((item) => (item.id === studio.id ? { ...item, favorited } : item)));
    setFavoriteStudios((current) => {
      const others = current.filter((item) => item.id !== studio.id);
      return favorited ? [{ ...studio, favorited }, ...others] : others;
    });
  }

  async function handleToggleFavorite(studio: StudioSearchResult) {
    applyFavorite(studio, !studio.favorited);
    const favorited = await toggleFavorite(studio.id, studio.favorited);
    if (favorited === studio.favorited) applyFavorite(studio, favorited);
  }

  const openStudio = (studio: StudioSearchResult) =>
    router.push({ pathname: '/explore/studio/[id]', params: { id: studio.id } }, { withAnchor: true });

  if(session?.tattooStudioId) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: theme.background }} contentContainerStyle={styles.containerStudio}>
        <View style={styles.intro}>
          <Text style={[styles.introTitle, { color: theme.textStrong }]}>Parabéns, o perfil do seu estúdio foi criado com sucesso!</Text>
          <Text style={[styles.introText, { color: theme.text }]}>Complete o cadastro do seu estúdio e seja encontrado por diversos tatuadores</Text>
        </View>
        <CardHome
          icon={identity.verified ? 'user-check' : 'user-clock'}
          label={identity.verified ? 'Identidade verificada' : 'Faça a verificação de identidade'}
          disabled={identity.verified}
          onPress={() => router.push("/verify")}
        />
        <CardHome icon='plus' label='Adicionar informações' onPress={() => router.push("/profile/add-information", { withAnchor: true })}/>
        <CardHome icon='images' label='Adicionar fotos' onPress={() => router.push("/profile/photos", { withAnchor: true })}/>
        <CardHome icon='calendar-days' label='Horários e valores' onPress={() => router.push("/profile/opening-hours", { withAnchor: true })}/>
      </ScrollView>
    );
  }

  if (session?.tattooArtistId) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: theme.background }} contentContainerStyle={styles.containerArtist}>
        <Text style={{fontSize: 20, fontWeight: "600"}}>Encontre o estúdio ideal para seu próximo guest</Text>
        <IdentityBanner />
        {status && <Text style={{ color: "#ff0000", textAlign: "center"}}>{status}</Text>}
        <CarouselHome
          title='Na sua região'
          studios={regionStudios}
          emptyMessage='Nenhum estúdio na sua região'
          onPressItem={openStudio}
          onToggleFavorite={handleToggleFavorite}
          label={region ? formatRegion(region.city, region.state) : undefined}
        />
        <CarouselHome
          title='Favoritos'
          studios={favoriteStudios}
          emptyMessage='Toque no coração de um estúdio para salvá-lo aqui'
          onPressItem={openStudio}
          onToggleFavorite={handleToggleFavorite}
          label='Meus favoritos'
        />
        <CarouselHome
          title='Melhor avaliados'
          studios={regionStudios}
          emptyMessage='Nenhum estúdio na sua região'
          onPressItem={openStudio}
          onToggleFavorite={handleToggleFavorite}
          label='4 ou 5 estrelas'
        />
      </ScrollView>
    );
  }
  return(
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background}]}>
        <Text>Não encontramos um perfil para essa conta.</Text>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: 24, gap: 40 },
  containerArtist: { flexGrow: 1, padding: 24, gap: 32 },
  containerStudio: { flexGrow: 1, padding: 24, gap: 20 },
  intro: { alignItems: "center", gap: 8, marginBottom: 6 },
  introTitle: { fontFamily: FontFamily.bold, fontSize: 17, textAlign: "center" },
  introText: { fontFamily: FontFamily.regular, fontSize: 15, textAlign: "center" },
})