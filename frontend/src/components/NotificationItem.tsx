import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";
import { PHASE_LABELS, bookingDates, getPhaseColor, type BookingPhase } from "@/components/BookingCard";
import type { AppNotification } from "@/services/api";
import { formatDateBR } from "@/utils/format";

interface NotificationItemProps {
    notification: AppNotification;
    phase: BookingPhase;
    onPress: () => void;
}

export function NotificationItem({ notification, phase, onPress }: NotificationItemProps) {
    const theme = useTheme();
    const isMessage = notification.type === "NEW_MESSAGE";
    const dates = bookingDates(notification.booking);
    const period = dates.length === 1
        ? `Dia ${formatDateBR(dates[0])}`
        : `De ${formatDateBR(dates[0])} à ${formatDateBR(dates[dates.length - 1])}`;

    return (
        <Pressable
            onPress={onPress}
            style={[styles.card, { backgroundColor: `${theme.backgroundSelected}26`, borderColor: `${theme.backgroundSelected}66` }]}
            accessibilityRole="button"
        >
            <View style={styles.header}>
                <View style={styles.nameRow}>
                    {!notification.read && <View style={[styles.dot, { backgroundColor: theme.backgroundElement }]} />}
                    <Text
                        style={{ color: theme.textStrong, fontSize: 15, fontWeight: notification.read ? "400" : "700", flexShrink: 1 }}
                        numberOfLines={1}
                    >
                        {notification.counterpartName}
                    </Text>
                </View>
                {isMessage ? (
                    <Text style={[styles.status, { backgroundColor: theme.backgroundElement }]} numberOfLines={1}>Nova mensagem</Text>
                ) : (
                    <Text style={[styles.status, { backgroundColor: getPhaseColor(phase.kind, theme) }]} numberOfLines={1}>
                        {PHASE_LABELS[phase.kind]}
                    </Text>
                )}
            </View>
            {isMessage && notification.lastMessage ? (
                <Text style={{ color: theme.textStrong, fontSize: 13 }} numberOfLines={2}>{notification.lastMessage.body}</Text>
            ) : (
                <Text style={{ color: theme.textStrong, fontSize: 12, fontWeight: "500" }}>{period}</Text>
            )}
        </Pressable>
    )
}

const styles = StyleSheet.create({
    card: { borderWidth: 1, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 14, gap: 4 },
    header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
    nameRow: { flex: 1, flexDirection: "row", alignItems: "center", gap: 6 },
    dot: { width: 8, height: 8, borderRadius: 4 },
    status: { minWidth: 118, textAlign: "center", color: "#ffffff", fontSize: 11, fontWeight: "500", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, overflow: "hidden" },
})
