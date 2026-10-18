import React, {useEffect, useState } from 'react';
import { ScrollView, View, StyleSheet, Text } from "react-native";
import { Button } from '@/components/Button';
import { router } from "expo-router";
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/hooks/use-auth';
import { api, ApiError } from '@/services/api'
import { VacancyItemList } from '@/components/VacancyItemList';

type Vacancy = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  percentageValue: number | null;
  dailyRate: number | null;
};

export default function AgendaScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if(!session?.tattooStudioId) return;

    api.listVacanciesByStudio(session.token, session.tattooStudioId)
      .then(setVacancies)
      .catch((error) => {
        setStatus(error instanceof ApiError ? error.message: "Erro de conexão.")
      })
  }, [session?.tattooStudioId])
  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background}]}>
      {status && <Text style={{ color: "red", textAlign: "center" }}>{status}</Text>}

      {vacancies.length === 0 && !status && (
        <Text style={{ color: theme.textSecondary, textAlign: "center" }}>
          Nenhuma vaga encontrada
        </Text>
      )}

      <Text style={[{ color: theme.backgroundElement, fontWeight:"700", fontSize: 20}]}>Vagas disponíveis</Text>
      {vacancies.map((vacancy) => (
        <VacancyItemList
          key={vacancy.id}
          label={`${vacancy.percentageValue ? 'Porcentagem: ' + vacancy.percentageValue + '%': 'Diária: R$' + vacancy.dailyRate}`}
          date={`${new Date(vacancy.date).toLocaleDateString("pt-BR")} - ${vacancy.startTime} - ${vacancy.endTime}`}
          status='avaiable'
          onPress={() => {}}
        />
      ))}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, gap: 12 },
})