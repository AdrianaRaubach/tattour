import React from 'react';
import { ScrollView, View, StyleSheet, Text } from "react-native";
import { CardHome } from '@/components/CardHome';
import { router } from "expo-router";
import { useTheme } from "@/hooks/use-theme";

export default function LoginScreen() {
  const theme = useTheme();
  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background}]}>
      <Text style={[{ color: theme.text, fontSize: 18, textAlign:"center" }]}>Complete o cadastro do seu estúdio e seja encontrado por diversos tatuadores</Text>
      <CardHome icon='user-check' label='Faça a verificação de identidade' onPress={() => router.push("/tattoo-studio/verify")}/>
      <CardHome icon='plus' label='Adicionar informações' onPress={() => router.push("/tattoo-studio/add-information")}/>
      <CardHome icon='images' label='Adicionar fotos' onPress={() => router.push("/tattoo-studio/verify")}/>
      <CardHome icon='calendar-days' label='Gerenciar vagas' onPress={() => router.push("/tattoo-studio/vacancy-manager")}/>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: 24, gap: 40 },
})