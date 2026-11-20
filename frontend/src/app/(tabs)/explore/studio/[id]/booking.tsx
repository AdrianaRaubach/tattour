import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import { router, useLocalSearchParams } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/Button";
import { ScreenHeader } from "@/components/ScreenHeader";
import { BookingCalendar, isSelectable } from "@/components/BookingCalendar";
import { api, ApiError, type ChargeType, type DayAvailability, type TattooStudioDetail } from "@/services/api";
import { formatCurrency, formatDateBR, toDateParam } from "@/utils/format";
import { useIdentity } from "@/hooks/use-identity";
import { isIdentityRequired, promptIdentityVerification } from "@/utils/identity";

const BOOKING_WINDOW_DAYS = 92;

export default function BookingScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const identity = useIdentity();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [studio, setStudio] = useState<TattooStudioDetail | null>(null);
  const [availability, setAvailability] = useState<DayAvailability[]>([]);
  const [chargeType, setChargeType] = useState<ChargeType | null>(null);
  const [start, setStart] = useState<string>();
  const [end, setEnd] = useState<string>();
  const [status, setStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!session || !id) return;
    const today = new Date();
    const lastDay = new Date(today);
    lastDay.setDate(today.getDate() + BOOKING_WINDOW_DAYS - 1);

    Promise.all([
      api.getTattooStudio(session.token, id),
      api.getStudioAvailability(session.token, id, toDateParam(today), toDateParam(lastDay)),
    ])
      .then(([foundStudio, days]) => {
        setStudio(foundStudio);
        setAvailability(days);
        const offersDailyRate = foundStudio.openingHours.some((hour) => hour.dailyRate != null);
        setChargeType(offersDailyRate ? "DAILY_RATE" : "PERCENTAGE");
      })
      .catch((error) => setStatus(error instanceof ApiError ? error.message : "Erro de conexão"));
  }, [session, id]);

  const selectedDays = useMemo(() => {
    if (!start || !chargeType) return [];
    const last = end ?? start;
    return availability.filter((day) => day.date >= start && day.date <= last && isSelectable(day, chargeType));
  }, [availability, chargeType, start, end]);

  if (!studio || !chargeType) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.background }]}>
        {status ? <Text style={{ color: "red" }}>{status}</Text> : <ActivityIndicator color={theme.backgroundElement} />}
      </View>
    );
  }

  const offers = {
    PERCENTAGE: studio.openingHours.some((hour) => hour.percentageValue != null),
    DAILY_RATE: studio.openingHours.some((hour) => hour.dailyRate != null),
  };
  const percentages = [...new Set(studio.openingHours.map((hour) => hour.percentageValue).filter((value) => value != null))];
  const dailyRates = [...new Set(studio.openingHours.map((hour) => hour.dailyRate).filter((value): value is number => value != null))];
  const total = selectedDays.reduce((sum, day) => sum + (day.dailyRate ?? 0), 0);
  const selectedPercentages = [...new Set(selectedDays.map((day) => day.percentageValue))];

  function selectChargeType(next: ChargeType) {
    setChargeType(next);
    setStart(undefined);
    setEnd(undefined);
  }

  function selectDate(date: string) {
    setStatus(null);
    if (!start || end) {
      setStart(date);
      setEnd(undefined);
    } else if (date < start) {
      setStart(date);
    } else {
      setEnd(date);
    }
  }

  async function confirm() {
    if (!session || selectedDays.length === 0 || !chargeType) return;
    if (identity.status && !identity.verified) {
      promptIdentityVerification("Para solicitar uma reserva, verifique a sua identidade. Leva poucos minutos.");
      return;
    }
    setSubmitting(true);
    setStatus(null);
    try {
      await api.createBooking(session.token, {
        tattooStudioId: studio!.id,
        chargeType,
        dates: selectedDays.map((day) => day.date),
      });
      Alert.alert("Agendamento enviado", "O estúdio tem 24 horas para aprovar a reserva. Acompanhe pela aba Agenda.");
      router.dismissAll();
      router.replace("/agenda");
    } catch (error) {
      if (isIdentityRequired(error)) {
        promptIdentityVerification("Para solicitar uma reserva, verifique a sua identidade. Leva poucos minutos.");
      } else {
        setStatus(error instanceof ApiError ? error.message : "Erro de conexão");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={[styles.frame, { borderColor: theme.backgroundElement }]}>
        <ScreenHeader title="Confirmação" />

        <ScrollView contentContainerStyle={styles.content}>
          <Text style={[styles.sectionTitle, { color: theme.backgroundElement }]}>Selecione o tipo de cobrança</Text>
          <View style={styles.options}>
            {(["PERCENTAGE", "DAILY_RATE"] as const).map((option) => {
              const selected = chargeType === option;
              const value = option === "PERCENTAGE"
                ? percentages.map((percentage) => `${percentage}%`).join(" / ")
                : dailyRates.map(formatCurrency).join(" / ");
              return (
                <View key={option} style={styles.option}>
                  <Text style={[styles.optionLabel, { color: theme.backgroundElement }]}>
                    {option === "PERCENTAGE" ? "Porcentagem (%)" : "Diária"}
                  </Text>
                  <Pressable
                    disabled={!offers[option]}
                    onPress={() => selectChargeType(option)}
                    style={[
                      styles.optionValue,
                      { borderColor: theme.backgroundElement, opacity: offers[option] ? 1 : 0.4 },
                      selected && { backgroundColor: theme.backgroundSelected },
                    ]}
                  >
                    <Text style={{ color: selected ? theme.textBtn : theme.text, fontWeight: "600" }} numberOfLines={1}>
                      {offers[option] ? value : "Não oferece"}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>

          <Text style={[styles.sectionTitle, { color: theme.backgroundElement }]}>Confirme o período</Text>
          <View style={styles.options}>
            {[{ label: "Início", value: start }, { label: "Fim", value: end ?? start }].map((field) => (
              <View key={field.label} style={styles.option}>
                <Text style={[styles.optionLabel, { color: theme.backgroundElement }]}>{field.label}</Text>
                <Text style={[styles.optionValue, { color: theme.text, borderColor: theme.backgroundElement }]}>
                  {field.value ? formatDateBR(field.value) : "Toque no calendário"}
                </Text>
              </View>
            ))}
          </View>

          <BookingCalendar availability={availability} chargeType={chargeType} start={start} end={end} onSelectDate={selectDate} />

          {selectedDays.length > 0 && (
            <View style={[styles.summary, { backgroundColor: theme.backgroundCard }]}>
              <Text style={{ color: theme.text, fontWeight: "700" }}>
                {`${selectedDays.length} ${selectedDays.length === 1 ? "dia selecionado" : "dias selecionados"}`}
              </Text>
              <Text style={{ color: theme.textSecondary, fontSize: 13 }}>{selectedDays.map((day) => formatDateBR(day.date)).join(", ")}</Text>
              <Text style={{ color: theme.backgroundElement, fontWeight: "700", fontSize: 16 }}>
                {chargeType === "DAILY_RATE"
                  ? `Total: ${formatCurrency(total)}`
                  : `${selectedPercentages.join("% / ")}% de comissão`}
              </Text>
            </View>
          )}

          <Text style={{ color: theme.textSecondary, fontSize: 12, textAlign: "center" }}>
            Dias fechados, lotados ou sem a forma de cobrança escolhida não entram no período. Após a confirmação, o estúdio tem 24 horas para aprovar a reserva.
          </Text>

          {status && <Text style={{ color: "red", textAlign: "center" }}>{status}</Text>}
        </ScrollView>

        <View style={styles.footer}>
          <Button label={submitting ? "Enviando..." : "Confirmar"} disabled={submitting || selectedDays.length === 0} onPress={confirm} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  frame: { flex: 1, borderWidth: 1, borderRadius: 24, overflow: "hidden" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { padding: 16, gap: 14, paddingBottom: 24 },
  sectionTitle: { fontSize: 17, fontWeight: "700" },
  options: { flexDirection: "row", gap: 10 },
  option: { flex: 1, gap: 4 },
  optionLabel: { fontSize: 12, fontWeight: "700" },
  optionValue: { borderWidth: 1, borderRadius: 16, paddingVertical: 9, paddingHorizontal: 8, textAlign: "center", alignItems: "center" },
  summary: { padding: 14, borderRadius: 14, gap: 4 },
  footer: { padding: 12 },
});
