import { Pressable, StyleSheet, Text, View } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { useTheme } from "@/hooks/use-theme";
import type { Booking, BookingAction, BookingStatus } from "@/services/api";
import { formatCurrency, formatDateBR } from "@/utils/format";

const STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: "Pendente",
  APPROVED: "Aprovado",
  REJECTED: "Recusado",
  CANCELLED: "Cancelado",
};

interface BookingCardProps {
  booking: Booking;
  viewer: "tattoo-artist" | "tattoo-studio";
  busy?: boolean;
  onAction: (action: BookingAction) => void;
  onPressTitle?: () => void;
}

export function BookingCard({ booking, viewer, busy, onAction, onPressTitle }: BookingCardProps) {
  const theme = useTheme();
  const statusColor = {
    PENDING: theme.statusColorPending,
    APPROVED: theme.statusColorApproved,
    REJECTED: theme.statusColorCancelled,
    CANCELLED: theme.statusColorCancelled,
  }[booking.status];

  const title = viewer === "tattoo-artist" ? booking.tattooStudio.tattooStudioName : booking.tattooArtist.name;
  const dates = booking.days.map((day) => day.date);
  const period = dates.length === 1
    ? formatDateBR(dates[0])
    : `${formatDateBR(dates[0])} a ${formatDateBR(dates[dates.length - 1])}`;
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
    <View style={[styles.card, { backgroundColor: theme.backgroundCard, borderColor: theme.backgroundSelected }]}>
      <View style={styles.header}>
        <Pressable onPress={onPressTitle} disabled={!onPressTitle} style={styles.titleButton} hitSlop={6}>
          <Text style={[styles.title, { color: onPressTitle ? theme.backgroundElement : theme.text }]} numberOfLines={1}>{title}</Text>
        </Pressable>
        <Text style={[styles.status, { backgroundColor: statusColor }]}>{STATUS_LABELS[booking.status]}</Text>
      </View>

      <View style={styles.row}>
        <FontAwesome6 name="calendar-days" size={12} color={theme.backgroundElement} />
        <Text style={{ color: theme.text, fontSize: 13 }}>
          {`${period} · ${dates.length} ${dates.length === 1 ? "dia" : "dias"}`}
        </Text>
      </View>
      <Text style={{ color: theme.textSecondary, fontSize: 13 }} numberOfLines={2}>{dates.map(formatDateBR).join(", ")}</Text>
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
  );
}

const styles = StyleSheet.create({
  card: { padding: 14, gap: 6, borderRadius: 16, borderWidth: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  titleButton: { flex: 1 },
  title: { fontSize: 16, fontWeight: "700" },
  status: { color: "#ffffff", fontSize: 12, fontWeight: "700", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: 6 },
  actions: { flexDirection: "row", gap: 10, marginTop: 6 },
  actionButton: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1, alignItems: "center" },
});
