import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Dimensions, FlatList, Pressable, StyleSheet, TextInput, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "@/components/AppText";
import { ScreenHeader } from "@/components/ScreenHeader";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { useRealtime } from "@/hooks/use-realtime";
import { api, ApiError, type ChatClosedReason, type ChatMessage, type ChatState } from "@/services/api";

const MAX_LENGTH = 1000;

const CLOSED_TEXT: Record<ChatClosedReason, string> = {
  FINISHED: "Conversa encerrada: o agendamento terminou. Você ainda pode ler o histórico.",
  REJECTED: "Conversa encerrada: o pedido foi recusado.",
  CANCELLED: "Conversa encerrada: o agendamento foi cancelado.",
  NO_SHOW: "Conversa encerrada: o agendamento foi encerrado.",
};

function mergeMessages(current: ChatMessage[], incoming: ChatMessage[]): ChatMessage[] {
  const byId = new Map(current.map((message) => [message.id, message]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
}

function timeOf(value: string): string {
  const date = new Date(value);
  const time = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return time;
  return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")} ${time}`;
}

export default function ChatScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const token = session?.token;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chat, setChat] = useState<ChatState | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const initialized = useRef(false);
  const frameRef = useRef<View>(null);
  const bottomGap = useSharedValue(0);
  const { height: keyboardHeight } = useReanimatedKeyboardAnimation();
  const keyboardSpacer = useAnimatedStyle(() => ({
    height: Math.max(-keyboardHeight.value - bottomGap.value, 0),
  }));

  function measureBottomGap() {
    frameRef.current?.measureInWindow((_x, y, _width, height) => {
      bottomGap.value = Dimensions.get("window").height - (y + height);
    });
  }

  const markRead = useCallback(() => {
    if (!token || !bookingId) return;
    api.markChatAsRead(token, bookingId).catch(() => undefined);
  }, [token, bookingId]);

  const loadLatest = useCallback(async () => {
    if (!token || !bookingId) return;
    try {
      const page = await api.listChatMessages(token, bookingId);
      setMessages((current) => mergeMessages(current, page.messages));
      setChat(page.chat);
      setError(null);
      if (!initialized.current) {
        initialized.current = true;
        setHasMore(page.hasMore);
      }
      markRead();
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : "Erro de conexão.");
    } finally {
      setLoading(false);
    }
  }, [token, bookingId, markRead]);

  useEffect(() => {
    setMessages([]);
    initialized.current = false;
    setLoading(true);
    loadLatest();
  }, [loadLatest]);

  useRealtime((event) => {
    if (event.event === "ready" || event.event === "resumed") {
      loadLatest();
      return;
    }
    if (event.event === "chat.message" && event.message.bookingId === bookingId) {
      setMessages((current) => mergeMessages(current, [event.message]));
      if (event.message.senderRole !== chat?.viewerRole) markRead();
    }
  });

  async function loadOlder() {
    if (!token || !bookingId || loadingOlder || !hasMore || messages.length === 0) return;
    setLoadingOlder(true);
    try {
      const page = await api.listChatMessages(token, bookingId, messages[0].id);
      setMessages((current) => mergeMessages(current, page.messages));
      setHasMore(page.hasMore);
    } catch {
      return;
    } finally {
      setLoadingOlder(false);
    }
  }

  async function send() {
    const body = draft.trim();
    if (!token || !bookingId || !body || sending) return;
    setSending(true);
    setError(null);
    try {
      const message = await api.sendChatMessage(token, bookingId, body);
      setMessages((current) => mergeMessages(current, [message]));
      setDraft("");
      listRef.current?.scrollToOffset({ offset: 0, animated: true });
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : "Erro de conexão.");
      if (failure instanceof ApiError && failure.code === "CHAT_CLOSED") loadLatest();
    } finally {
      setSending(false);
    }
  }

  const open = chat?.open ?? false;
  const canSend = open && draft.trim().length > 0 && !sending;
  const data = [...messages].reverse();

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View ref={frameRef} onLayout={measureBottomGap} style={[styles.frame, { borderColor: theme.backgroundElement }]}>
        <ScreenHeader title={chat?.counterpartName ?? "Conversa"} />

        <View style={styles.flex}>
          {loading ? (
            <View style={styles.center}>
              <ActivityIndicator color={theme.backgroundElement} />
            </View>
          ) : data.length === 0 ? (
            <View style={styles.center}>
              <Text style={[styles.empty, { color: theme.textSecondary }]}>
                {open ? "Nenhuma mensagem ainda. Comece a conversa!" : "Nenhuma mensagem foi trocada."}
              </Text>
            </View>
          ) : (
            <FlatList
              ref={listRef}
              data={data}
              inverted
              keyExtractor={(message) => message.id}
              contentContainerStyle={styles.list}
              keyboardShouldPersistTaps="handled"
              onEndReached={loadOlder}
              onEndReachedThreshold={0.3}
              ListFooterComponent={loadingOlder ? <ActivityIndicator color={theme.backgroundElement} /> : null}
              renderItem={({ item }) => {
                const mine = item.senderRole === chat?.viewerRole;
                return (
                  <View style={[styles.bubbleRow, { justifyContent: mine ? "flex-end" : "flex-start" }]}>
                    <View
                      style={[
                        styles.bubble,
                        mine
                          ? { backgroundColor: theme.backgroundElement, borderBottomRightRadius: 4 }
                          : { backgroundColor: theme.panelGlass, borderColor: theme.tabBorder, borderWidth: 1, borderBottomLeftRadius: 4 },
                      ]}
                    >
                      <Text style={{ color: mine ? theme.textBtn : theme.textStrong, fontSize: 15 }}>{item.body}</Text>
                      <Text style={[styles.time, { color: mine ? `${theme.textBtn}CC` : theme.textSecondary }]}>
                        {timeOf(item.createdAt)}
                        {mine && item.readAt ? "  ✓✓" : ""}
                      </Text>
                    </View>
                  </View>
                );
              }}
            />
          )}

          {error && <Text style={styles.error}>{error}</Text>}

          {!loading && chat && !open && chat.closedReason && (
            <View style={[styles.closed, { borderTopColor: theme.tabBorder, backgroundColor: theme.panelGlass }]}>
              <Ionicons name="lock-closed-outline" size={16} color={theme.textSecondary} />
              <Text style={{ color: theme.textSecondary, fontSize: 13, flex: 1 }}>{CLOSED_TEXT[chat.closedReason]}</Text>
            </View>
          )}

          {!loading && open && (
            <View style={[styles.composer, { borderTopColor: theme.tabBorder }]}>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder="Escreva uma mensagem"
                placeholderTextColor={theme.textSecondary}
                multiline
                maxLength={MAX_LENGTH}
                style={[styles.input, { color: theme.textStrong, borderColor: theme.tabBorder, backgroundColor: theme.panelGlass }]}
              />
              <Pressable
                onPress={send}
                disabled={!canSend}
                accessibilityRole="button"
                accessibilityLabel="Enviar mensagem"
                style={[styles.sendButton, { backgroundColor: theme.backgroundElement, opacity: canSend ? 1 : 0.4 }]}
              >
                {sending ? <ActivityIndicator color={theme.textBtn} /> : <Ionicons name="send" size={18} color={theme.textBtn} />}
              </Pressable>
            </View>
          )}

          <Animated.View style={keyboardSpacer} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  frame: { flex: 1, borderWidth: 1, borderRadius: 24, overflow: "hidden" },
  flex: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { flexGrow: 1, paddingHorizontal: 14, paddingVertical: 12, gap: 6 },
  empty: { textAlign: "center", paddingHorizontal: 24 },
  bubbleRow: { flexDirection: "row" },
  bubble: { maxWidth: "80%", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, gap: 2 },
  time: { fontSize: 10, alignSelf: "flex-end" },
  error: { color: "red", textAlign: "center", paddingHorizontal: 14, paddingVertical: 4, fontSize: 13 },
  closed: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, borderTopWidth: 1 },
  composer: { flexDirection: "row", alignItems: "flex-end", gap: 8, padding: 10, borderTopWidth: 1 },
  input: { flex: 1, maxHeight: 120, minHeight: 42, borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15 },
  sendButton: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
});
