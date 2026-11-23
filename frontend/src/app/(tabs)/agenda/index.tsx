import React, { useCallback, useMemo, useState } from "react";
import { Alert, RefreshControl, SectionList, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import { router, useFocusEffect } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { useNotifications } from "@/hooks/use-notifications";
import { BookingCard, bookingDates, getBookingPhase, penaltyValue, type BookingPhase } from "@/components/BookingCard";
import { api, ApiError, type Booking, type BookingAction } from "@/services/api";
import { downloadContract } from "@/services/contract";
import { toDateParam } from "@/utils/format";
import { isIdentityRequired, promptIdentityVerification } from "@/utils/identity";

const CONFIRMATIONS: Record<"approve" | "reject", { title: string; message: string }> = {
  approve: { title: "Aprovar agendamento", message: "O tatuador será confirmado nesses dias." },
  reject: { title: "Recusar agendamento", message: "Os dias voltam a ficar disponíveis para outros tatuadores." },
};

function confirmationOf(booking: Booking, action: BookingAction, viewer: "tattoo-artist" | "tattoo-studio") {
  if (action === "approve" || action === "reject") return CONFIRMATIONS[action];

  if (action === "no-show") {
    return {
      title: "Registrar não comparecimento",
      message: "O agendamento será encerrado e o tatuador pagará ao estúdio multa de 50% do valor de referência, conforme o contrato.",
    };
  }

  const preview = booking.cancellationPreview;
  const fine = preview && preview.percentage > 0
    ? `Você pagará ${viewer === "tattoo-studio" ? "ao tatuador" : "ao estúdio"} multa de ${penaltyValue(preview)}, conforme o contrato.`
    : booking.status === "PENDING"
      ? "Sem multa, porque o pedido ainda não foi aprovado."
      : "Sem multa, porque o cancelamento é feito com antecedência.";
  return { title: "Cancelar agendamento", message: `${fine} Os dias voltam a ficar disponíveis.` };
}

type AgendaItem = { booking: Booking; phase: BookingPhase };

export default function AgendaScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const viewer = session?.tattooStudioId ? "tattoo-studio" : "tattoo-artist";
  const { notifications } = useNotifications();
  const unreadChatBookingIds = useMemo(
    () => new Set(notifications.filter((item) => item.type === "NEW_MESSAGE" && !item.read).map((item) => item.booking.id)),
    [notifications],
  );
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setStatus(null);
    try {
      setBookings(viewer === "tattoo-studio"
        ? await api.listTattooStudioBookings(session.token)
        : await api.listTattooArtistBookings(session.token));
    } catch (error) {
      setStatus(error instanceof ApiError ? error.message : "Erro de conexão.");
    } finally {
      setLoading(false);
    }
  }, [session, viewer]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const sections = useMemo(() => {
    const today = toDateParam(new Date());
    const items: AgendaItem[] = bookings.map((booking) => ({ booking, phase: getBookingPhase(booking, today) }));
    const firstDate = (item: AgendaItem) => bookingDates(item.booking)[0] ?? "";
    const lastDate = (item: AgendaItem) => bookingDates(item.booking).at(-1) ?? "";

    const upcoming = items.filter((item) => item.phase.upcoming).sort((a, b) => firstDate(a).localeCompare(firstDate(b)));
    const closed = items.filter((item) => !item.phase.upcoming).sort((a, b) => lastDate(b).localeCompare(lastDate(a)));

    return [
      { title: "Próximos compromissos", data: upcoming },
      { title: "Encerrados", data: closed },
    ].filter((section) => section.data.length > 0);
  }, [bookings]);

  async function runAction(booking: Booking, action: BookingAction) {
    if (!session) return;
    setBusyId(booking.id);
    try {
      const updated = await api.updateBookingStatus(session.token, booking.id, action);
      setBookings((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    } catch (error) {
      if (isIdentityRequired(error)) {
        promptIdentityVerification("Para aprovar ou recusar reservas, verifique a sua identidade. Leva poucos minutos.");
        return;
      }
      Alert.alert("Não foi possível atualizar", error instanceof ApiError ? error.message : "Erro de conexão.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDownloadContract(booking: Booking) {
    if (!session) return;
    setDownloadingId(booking.id);
    try {
      await downloadContract(session.token, booking.id);
    } catch (error) {
      Alert.alert("Não foi possível baixar o contrato", error instanceof ApiError ? error.message : "Erro de conexão.");
    } finally {
      setDownloadingId(null);
    }
  }

  function confirmAction(booking: Booking, action: BookingAction) {
    const { title, message } = confirmationOf(booking, action, viewer);
    Alert.alert(title, message, [
      { text: "Voltar", style: "cancel" },
      { text: "Confirmar", style: action === "approve" ? "default" : "destructive", onPress: () => runAction(booking, action) },
    ]);
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={[styles.frame, { borderColor: theme.backgroundSelected }]}>
        <View style={[styles.header, { backgroundColor: theme.backgroundSelected }]}>
          <Text style={[styles.headerTitle, { color: theme.textBtn }]}>Agenda</Text>
        </View>

        <SectionList
          sections={sections}
          keyExtractor={({ booking }) => booking.id}
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
          stickySectionHeadersEnabled={false}
          ListHeaderComponent={status ? <Text style={{ color: "red", textAlign: "center" }}>{status}</Text> : null}
          ListEmptyComponent={
            !loading && !status ? (
              <Text style={{ color: theme.textSecondary, textAlign: "center", marginTop: 16 }}>
                {viewer === "tattoo-studio" ? "Nenhum pedido de agendamento ainda" : "Você ainda não fez nenhum agendamento"}
              </Text>
            ) : null
          }
          renderSectionHeader={({ section }) => (
            <View style={[styles.sectionHeader, { borderTopColor: theme.backgroundSelected }]}>
              <Text style={[styles.sectionTitle, { color: theme.backgroundElement }]}>{section.title}</Text>
            </View>
          )}
          renderItem={({ item }) => (
            <BookingCard
              booking={item.booking}
              phase={item.phase}
              viewer={viewer}
              busy={busyId === item.booking.id}
              onAction={(action) => confirmAction(item.booking, action)}
              downloading={downloadingId === item.booking.id}
              onDownloadContract={() => handleDownloadContract(item.booking)}
              onOpenChat={() => router.push({ pathname: "/agenda/chat/[bookingId]", params: { bookingId: item.booking.id } })}
              chatUnread={unreadChatBookingIds.has(item.booking.id)}
              onPressTitle={viewer === "tattoo-studio"
                ? () => router.push({ pathname: "/agenda/artist/[id]", params: { id: item.booking.tattooArtist.id } })
                : undefined}
            />
          )}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  frame: { flex: 1, borderWidth: 1, borderRadius: 24, overflow: "hidden" },
  header: { height: 64, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 24, fontWeight: "400" },
  content: { flexGrow: 1, paddingHorizontal: 16, paddingBottom: 24 },
  sectionHeader: { marginTop: 16, paddingTop: 8, paddingBottom: 4, borderTopWidth: 1 },
  sectionTitle: { fontSize: 18, fontWeight: "600" },
});
