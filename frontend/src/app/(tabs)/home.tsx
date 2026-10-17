import React from 'react';
import { ScrollView, View, StyleSheet, Text } from "react-native";
import { CardHome } from '@/components/CardHome';
import { router } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth"

export default function HomeScreen() {
  const theme = useTheme();
  const { session } = useAuth();

  if(session?.tattooStudioId) {
    return (
      <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background}]}>
        <Text style={[{ color: theme.text, fontSize: 18, textAlign:"center" }]}>Complete o cadastro do seu estúdio e seja encontrado por diversos tatuadores</Text>
        <CardHome icon='user-check' label='Faça a verificação de identidade' onPress={() => router.push("/verify")}/>
        <CardHome icon='plus' label='Adicionar informações' onPress={() => router.push("/profile/add-information")}/>
        <CardHome icon='images' label='Adicionar fotos' onPress={() => router.push("/verify")}/>
        <CardHome icon='calendar-days' label='Gerenciar vagas' onPress={() => router.push("/agenda/vacancy-manager")}/>
      </ScrollView>
    );
  }

  if (session?.tattooArtistId) {
    return (
      <Text>Encontre o estúdio ideal para seu próximo guest</Text>
    );
  }
  return(
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Não encontramos um perfil para essa conta.</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: 24, gap: 40 },
})