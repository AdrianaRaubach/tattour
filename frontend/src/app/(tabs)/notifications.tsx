import { useCallback, useMemo, useRef, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { BlurTargetView } from "expo-blur";
import { Text } from "@/components/AppText";
import { useTheme } from "@/hooks/use-theme";
import { useNotifications } from "@/hooks/use-notifications";
import { NotificationItem } from "@/components/NotificationItem";
import { BookingNotificationModal } from "@/components/BookingNotificationModal";
import { ReviewNotificationModal } from "@/components/ReviewNotificationModal";
import { getBookingPhase } from "@/components/BookingCard";
import type { AppNotification } from "@/services/api";
import { toDateParam } from "@/utils/format";

export default function NotificationsScreen() {
  const theme = useTheme();
  const { notifications, unreadCount, loading, error, load, markAsRead, markAllAsRead } = useNotifications();
  const blurTarget = useRef<View | null>(null);
  const [selected, setSelected] = useState<AppNotification | null>(null);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const today = useMemo(() => toDateParam(new Date()), [notifications]);

  function open(notification: AppNotification) {
    if (!notification.read) markAsRead(notification.id);
    if (notification.type === "NEW_MESSAGE") {
      router.push({ pathname: "/agenda/chat/[bookingId]", params: { bookingId: notification.booking.id } }, { withAnchor: true });
      return;
    }
    setSelected(notification);
  }

  const title = unreadCount > 0
    ? "Você tem novas notificações"
    : notifications.length > 0 ? "Notificações" : "Você não tem notificações";

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <BlurTargetView ref={blurTarget} style={styles.screen}>
        <FlatList
          data={notifications}
          keyExtractor={(notification) => notification.id}
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
          ListHeaderComponent={
            <View style={styles.titleBlock}>
              <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
              {unreadCount > 0 && (
                <Pressable onPress={markAllAsRead} hitSlop={8}>
                  <Text style={{ color: theme.backgroundElement, fontWeight: "600", fontSize: 13 }}>Marcar todas como lidas</Text>
                </Pressable>
              )}
              {error && <Text style={{ color: "red" }}>{error}</Text>}
            </View>
          }
          renderItem={({ item }) => (
            <NotificationItem notification={item} phase={getBookingPhase(item.booking, today)} onPress={() => open(item)} />
          )}
        />
      </BlurTargetView>

      {selected && selected.type === "REVIEW_REQUESTED" && (
        <ReviewNotificationModal
          key={selected.id}
          notification={selected}
          blurTarget={blurTarget}
          onClose={() => setSelected(null)}
          onChanged={() => load({ silent: true })}
        />
      )}
      {selected && selected.type !== "REVIEW_REQUESTED" && (
        <BookingNotificationModal
          key={selected.id}
          notification={selected}
          blurTarget={blurTarget}
          onClose={() => setSelected(null)}
          onChanged={() => load({ silent: true })}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 24, gap: 10 },
  titleBlock: { gap: 6, paddingTop: 12, paddingBottom: 10 },
  title: { fontSize: 22 },
});
