import React, { useEffect, useState } from 'react';
import { ScrollView, View, StyleSheet, Text } from "react-native";
import { CardHome } from '@/components/CardHome';
import { router } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth"
import { Header } from '@/components/Header';
import { CarouselHome } from '@/components/CarouselHome';
import { api, ApiError, type VacancyWithStudio } from '@/services/api';

export default function HomeScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const [regionVacancies, setRegionVacancies] = useState<VacancyWithStudio[]>([]);
  const [status, setStaus] = useState<string | null>(null);
  const [region, setRegion] = useState<{ city:string; state: string} | null>(null);

  function formatRegion(city: string, state: string) {
    const formattedCity = city
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
    return `${formattedCity}, ${state.toUpperCase()}`;
  }

  useEffect(() => {
    if (!session?.tattooArtistId) return;

    const today = new Date().toISOString().slice(0, 10);

    api.getTattooArtist(session.token, session.tattooArtistId)
      .then(({ address }) => {
        setRegion({ city: address.city, state: address.state });
        return api.listVacancies(session.token, { city: address.city, state: address.state, startDate: today })
      })
      .then(setRegionVacancies)
      .catch((error) => {
        setStaus(error instanceof ApiError ? error.message : "Erro de conexão")
      });
  }, [session?.tattooArtistId])

  if(session?.tattooStudioId) {
    return (
      <View>
        <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background}]}>
          <Text style={[{ color: theme.text, fontSize: 18, textAlign:"center" }]}>Complete o cadastro do seu estúdio e seja encontrado por diversos tatuadores</Text>
          <CardHome icon='user-check' label='Faça a verificação de identidade' onPress={() => router.push("/verify")}/>
          <CardHome icon='plus' label='Adicionar informações' onPress={() => router.push("/profile/add-information")}/>
          <CardHome icon='images' label='Adicionar fotos' onPress={() => router.push("/verify")}/>
          <CardHome icon='calendar-days' label='Gerenciar vagas' onPress={() => router.push("/agenda/vacancy-manager")}/>
        </ScrollView>
      </View>
    );
  }

  if (session?.tattooArtistId) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: theme.background }} contentContainerStyle={styles.containerArtist}>
        <Text style={{fontSize: 20, fontWeight: "600"}}>Encontre o estúdio ideal para seu próximo guest</Text>
        {status && <Text style={{ color: "#ff0000", textAlign: "center"}}>{status}</Text>}
        <CarouselHome
          title='Na sua região'
          vacancies={regionVacancies}
          emptyMessage='Nenhuma vaga disponível na sua região'
          onPressItem={(vacancy) => router.push('/(tabs)/agenda')}
          label={region ? formatRegion(region.city, region.state) : undefined}
        />
        <CarouselHome
          title='Favoritos'
          vacancies={regionVacancies}
          emptyMessage='Nenhuma vaga disponível na sua região'
          onPressItem={(vacancy) => router.push('/(tabs)/agenda')}
          label='Meus favoritos'
        />
        <CarouselHome
          title='Melhor avaliados'
          vacancies={regionVacancies}
          emptyMessage='Nenhuma vaga disponível na sua região'
          onPressItem={(vacancy) => router.push('/(tabs)/agenda')}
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
})