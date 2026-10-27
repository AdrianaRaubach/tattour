import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import { FontAwesome6 } from "@expo/vector-icons";
import { useTheme } from "@/hooks/use-theme";
import type { Booking, BookingAction } from "@/services/api";
import { formatCurrency, formatDateBR } from "@/utils/format";

export type BookingPhaseKind = "pending" | "approved" | "completed" | "rejected" | "cancelled" | "expired";

export type BookingPhase = { kind: BookingPhaseKind; upcoming: boolean };

export const PHASE_LABELS: Record<BookingPhaseKind, string> = {
  pending: "Aguardando aprovação",
  approved: "Aprovado",
  completed: "Concluído",
  rejected: "Recusado",
  cancelled: "Cancelado",
  expired: "Expirado",
};

export function getPhaseColor(kind: BookingPhaseKind, theme: ReturnType<typeof useTheme>): string {
  return {
    pending: theme.statusColorPending,
    approved: theme.statusColorAvaiable,
    completed: theme.statusColorApproved,
    rejected: theme.statusColorCancelled,
    cancelled: theme.statusColorCancelled,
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
  return { kind: booking.status === "REJECTED" ? "rejected" : "cancelled", upcoming: false };
}

interface BookingCardProps {
  booking: Booking;
  phase: BookingPhase;
  viewer: "tattoo-artist" | "tattoo-studio";
  busy?: boolean;
  onAction: (action: BookingAction) => void;
  onPressTitle?: () => void;
}

export function BookingCard({ booking, phase, viewer, busy, onAction, onPressTitle }: BookingCardProps) {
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

  const actions: { action: BookingAction; label: string; primary: boolean }[] = [];
  if (viewer === "tattoo-studio" && booking.status === "PENDING") {
    actions.push({ action: "approve", label: "Aprovar", primary: true }, { action: "reject", label: "Recusar", primary: false });
  }
  if (viewer === "tattoo-artist" && (booking.status === "PENDING" || booking.status === "APPROVED")) {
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
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: 10, gap: 3, borderBottomWidth: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  titleButton: { flex: 1 },
  title: { fontSize: 15, fontWeight: "500" },
  status: { minWidth: 118, textAlign: "center", color: "#ffffff", fontSize: 11, fontWeight: "500", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, overflow: "hidden" },
  location: { flexDirection: "row", alignItems: "center", gap: 4 },
  details: { gap: 6, marginTop: 6 },
  actions: { flexDirection: "row", gap: 10, marginTop: 4 },
  actionButton: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1, alignItems: "center" },
});
