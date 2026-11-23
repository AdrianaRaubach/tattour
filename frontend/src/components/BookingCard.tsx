import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import { FontAwesome6, Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/use-theme";
import type { Booking, BookingAction, Penalty } from "@/services/api";
import { formatCurrency, formatDateBR, toDateParam } from "@/utils/format";

export type BookingPhaseKind = "pending" | "approved" | "completed" | "rejected" | "cancelled" | "no_show" | "expired";

export type BookingPhase = { kind: BookingPhaseKind; upcoming: boolean };

export const PHASE_LABELS: Record<BookingPhaseKind, string> = {
  pending: "Aguardando aprovação",
  approved: "Aprovado",
  completed: "Concluído",
  rejected: "Recusado",
  cancelled: "Cancelado",
  no_show: "Não compareceu",
  expired: "Expirado",
};

export function getPhaseColor(kind: BookingPhaseKind, theme: ReturnType<typeof useTheme>): string {
  return {
    pending: theme.statusColorPending,
    approved: theme.statusColorAvaiable,
    completed: theme.statusColorApproved,
    rejected: theme.statusColorCancelled,
    cancelled: theme.statusColorCancelled,
    no_show: theme.statusColorCancelled,
    expired: theme.textSecondary,
  }[kind];
}

export function bookingDates(booking: Booking): string[] {
  return booking.days.map((day) => day.date).sort();
}

// Pedidos ainda em aberto e agendamentos aprovados com dias pela frente são "próximos compromissos";
// o resto (inclusive aprovados que já aconteceram) vai para "encerrados".
export function getBookingPhase(booking: Booking, today: string): BookingPhase {
  const dates = bookingDates(booking);
  const finished = dates.length > 0 && dates[dates.length - 1] < today;

  if (booking.status === "PENDING") return { kind: finished ? "expired" : "pending", upcoming: !finished };
  if (booking.status === "APPROVED") return { kind: finished ? "completed" : "approved", upcoming: !finished };
  if (booking.status === "NO_SHOW") return { kind: "no_show", upcoming: false };
  return { kind: booking.status === "REJECTED" ? "rejected" : "cancelled", upcoming: false };
}

export function penaltyValue(penalty: Penalty): string {
  return penalty.amount != null
    ? `${formatCurrency(penalty.amount)} (${penalty.percentage}%)`
    : `${penalty.percentage}% do valor de referência`;
}

export function penaltyText(booking: Booking, viewer: "tattoo-artist" | "tattoo-studio"): string | null {
  if (booking.status === "NO_SHOW" || booking.status === "CANCELLED") {
    const author = booking.cancelledBy === "TATTOO_STUDIO" ? "pelo estúdio" : "pelo tatuador";
    if (!booking.penaltyPercentage || !booking.penaltyPaidBy) {
      return booking.status === "CANCELLED" ? `Cancelado ${author}, sem multa` : null;
    }
    const viewerRole = viewer === "tattoo-artist" ? "TATTOO_ARTIST" : "TATTOO_STUDIO";
    const payer = booking.penaltyPaidBy === viewerRole ? "você" : booking.penaltyPaidBy === "TATTOO_STUDIO" ? "o estúdio" : "o tatuador";
    const reason = booking.status === "NO_SHOW" ? "Não comparecimento registrado pelo estúdio" : `Cancelado ${author}`;
    const value = penaltyValue({ percentage: booking.penaltyPercentage, amount: booking.penaltyAmount });
    return `${reason}. Multa de ${value}, paga por ${payer}.`;
  }
  return null;
}

interface BookingCardProps {
  booking: Booking;
  phase: BookingPhase;
  viewer: "tattoo-artist" | "tattoo-studio";
  busy?: boolean;
  onAction: (action: BookingAction) => void;
  onPressTitle?: () => void;
  downloading?: boolean;
  onDownloadContract?: () => void;
  onOpenChat?: () => void;
  chatUnread?: boolean;
}

export function BookingCard({ booking, phase, viewer, busy, onAction, onPressTitle, downloading, onDownloadContract, onOpenChat, chatUnread }: BookingCardProps) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);
  const statusColor = getPhaseColor(phase.kind, theme);

  const title = viewer === "tattoo-artist" ? booking.tattooStudio.tattooStudioName : booking.tattooArtist.name;
  const dates = bookingDates(booking);
  const period = dates.length === 1
    ? `Dia ${formatDateBR(dates[0])}`
    : `De ${formatDateBR(dates[0])} à ${formatDateBR(dates[dates.length - 1])}`;
  const percentages = [...new Set(booking.days.map((day) => day.percentageValue))].join("% / ");
  const charge = booking.chargeType === "DAILY_RATE" && booking.totalAmount != null
    ? `Diária · total ${formatCurrency(booking.totalAmount)}`
    : `Porcentagem · ${percentages}% de comissão`;

  const today = toDateParam(new Date());
  const started = dates.length > 0 && dates[0] <= today;
  const penalty = penaltyText(booking, viewer);

  const actions: { action: BookingAction; label: string; primary: boolean }[] = [];
  if (viewer === "tattoo-studio" && booking.status === "PENDING") {
    actions.push({ action: "approve", label: "Aprovar", primary: true }, { action: "reject", label: "Recusar", primary: false });
  }
  if (viewer === "tattoo-studio" && booking.status === "APPROVED") {
    if (phase.upcoming) actions.push({ action: "cancel", label: "Cancelar", primary: false });
    if (started && phase.upcoming) actions.push({ action: "no-show", label: "Não compareceu", primary: false });
  }
  if (viewer === "tattoo-artist" && phase.upcoming && (booking.status === "PENDING" || booking.status === "APPROVED")) {
    actions.push({ action: "cancel", label: "Cancelar", primary: false });
  }

  return (
    <Pressable
      onPress={() => setExpanded((current) => !current)}
      style={[styles.row, { borderBottomColor: `${theme.textSecondary}33` }]}
      accessibilityRole="button"
      accessibilityState={{ expanded }}
    >
      <View style={styles.header}>
        <Pressable onPress={onPressTitle} disabled={!onPressTitle} style={styles.titleButton} hitSlop={6}>
          <Text style={[styles.title, { color: onPressTitle ? theme.backgroundElement : theme.text }]} numberOfLines={1}>{title}</Text>
        </Pressable>
        {onOpenChat && (
          <Pressable onPress={onOpenChat} hitSlop={8} accessibilityRole="button" accessibilityLabel="Abrir conversa">
            <Ionicons name="chatbubble-ellipses-outline" size={22} color={theme.backgroundElement} />
            {chatUnread && <View style={[styles.chatDot, { backgroundColor: theme.statusColorCancelled, borderColor: theme.background }]} />}
          </Pressable>
        )}
        <Text style={[styles.status, { backgroundColor: statusColor }]} numberOfLines={1}>{PHASE_LABELS[phase.kind]}</Text>
      </View>

      {viewer === "tattoo-artist" && (
        <View style={styles.location}>
          <FontAwesome6 name="location-dot" size={11} color={theme.textSecondary} />
          <Text style={{ color: theme.textSecondary, fontSize: 12 }} numberOfLines={1}>
            {`${booking.tattooStudio.address.city}, ${booking.tattooStudio.address.state}`}
          </Text>
        </View>
      )}
      <Text style={{ color: theme.text, fontSize: 13, fontWeight: "500" }}>{period}</Text>

      {expanded && (
        <View style={styles.details}>
          <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
            {`${dates.length} ${dates.length === 1 ? "dia" : "dias"}: ${dates.map(formatDateBR).join(", ")}`}
          </Text>
          <Text style={{ color: theme.backgroundElement, fontSize: 14, fontWeight: "700" }}>{charge}</Text>
          {penalty && <Text style={{ color: theme.statusColorCancelled, fontSize: 13, fontWeight: "600" }}>{penalty}</Text>}

          {actions.length > 0 && (
            <View style={styles.actions}>
              {actions.map(({ action, label, primary }) => (
                <Pressable
                  key={action}
                  disabled={busy}
                  onPress={() => onAction(action)}
                  style={[
                    styles.actionButton,
                    { borderColor: theme.backgroundElement, opacity: busy ? 0.5 : 1 },
                    primary && { backgroundColor: theme.backgroundElement },
                  ]}
                >
                  <Text style={{ color: primary ? theme.textBtn : theme.backgroundElement, fontWeight: "700" }}>{label}</Text>
                </Pressable>
              ))}
            </View>
          )}

          {booking.status === "APPROVED" && onDownloadContract && (
            <Pressable
              disabled={downloading}
              onPress={onDownloadContract}
              style={[styles.actionButton, styles.contractButton, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundElement, opacity: downloading ? 0.7 : 1 }]}
            >
              {downloading ? (
                <ActivityIndicator color={theme.textBtn} />
              ) : (
                <>
                  <Text style={{ color: theme.textBtn, fontWeight: "700" }}>Baixar contrato</Text>
                  <FontAwesome6 name="file-pdf" size={14} color={theme.textBtn} />
                </>
              )}
            </Pressable>
          )}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: 10, gap: 3, borderBottomWidth: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  titleButton: { flex: 1 },
  chatDot: { position: "absolute", top: -2, right: -2, width: 10, height: 10, borderRadius: 5, borderWidth: 1.5 },
  title: { fontSize: 15, fontWeight: "500" },
  status: { minWidth: 118, textAlign: "center", color: "#ffffff", fontSize: 11, fontWeight: "500", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, overflow: "hidden" },
  location: { flexDirection: "row", alignItems: "center", gap: 4 },
  details: { gap: 6, marginTop: 6 },
  actions: { flexDirection: "row", gap: 10, marginTop: 4 },
  actionButton: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1, alignItems: "center" },
  contractButton: { flex: 0, flexDirection: "row", justifyContent: "center", gap: 8, marginTop: 4 },
});
