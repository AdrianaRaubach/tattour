import React, { useCallback, useState } from "react";
import { Alert, FlatList, RefreshControl, StyleSheet, Text } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { BookingCard } from "@/components/BookingCard";
import { api, ApiError, type Booking, type BookingAction, type BookingStatus } from "@/services/api";

const STATUS_ORDER: Record<BookingStatus, number> = { PENDING: 0, APPROVED: 1, REJECTED: 2, CANCELLED: 3 };

const CONFIRMATIONS: Record<BookingAction, { title: string; message: string }> = {
  approve: { title: "Aprovar agendamento", message: "O tatuador será confirmado nesses dias." },
  reject: { title: "Recusar agendamento", message: "Os dias voltam a ficar disponíveis para outros tatuadores." },
  cancel: { title: "Cancelar agendamento", message: "Os dias voltam a ficar disponíveis no estúdio." },
};

export default function AgendaScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const viewer = session?.tattooStudioId ? "tattoo-studio" : "tattoo-artist";
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setStatus(null);
    try {
      const found = viewer === "tattoo-studio"
        ? await api.listTattooStudioBookings(session.token)
        : await api.listTattooArtistBookings(session.token);
      setBookings([...found].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]));
    } catch (error) {
      setStatus(error instanceof ApiError ? error.message : "Erro de conexão.");
    } finally {
      setLoading(false);
    }
  }, [session, viewer]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function runAction(booking: Booking, action: BookingAction) {
    if (!session) return;
    setBusyId(booking.id);
    try {
      const updated = await api.updateBookingStatus(session.token, booking.id, action);
      setBookings((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    } catch (error) {
      Alert.alert("Não foi possível atualizar", error instanceof ApiError ? error.message : "Erro de conexão.");
    } finally {
      setBusyId(null);
    }
  }

  function confirmAction(booking: Booking, action: BookingAction) {
    const { title, message } = CONFIRMATIONS[action];
    Alert.alert(title, message, [
      { text: "Voltar", style: "cancel" },
      { text: "Confirmar", style: action === "approve" ? "default" : "destructive", onPress: () => runAction(booking, action) },
    ]);
  }

  return (
    <FlatList
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
      data={bookings}
      keyExtractor={(booking) => booking.id}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
      ListHeaderComponent={
        <>
          <Text style={[styles.title, { color: theme.backgroundElement }]}>
            {viewer === "tattoo-studio" ? "Pedidos de agendamento" : "Meus agendamentos"}
          </Text>
          {status && <Text style={{ color: "red", textAlign: "center" }}>{status}</Text>}
        </>
      }
      ListEmptyComponent={
        !loading && !status ? (
          <Text style={{ color: theme.textSecondary, textAlign: "center" }}>
            {viewer === "tattoo-studio" ? "Nenhum pedido de agendamento ainda" : "Você ainda não fez nenhum agendamento"}
          </Text>
        ) : null
      }
      renderItem={({ item }) => (
        <BookingCard
          booking={item}
          viewer={viewer}
          busy={busyId === item.id}
          onAction={(action) => confirmAction(item, action)}
          onPressTitle={viewer === "tattoo-studio"
            ? () => router.push({ pathname: "/agenda/artist/[id]", params: { id: item.tattooArtist.id } })
            : undefined}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, gap: 12 },
  title: { fontWeight: "700", fontSize: 20, marginBottom: 4 },
});
