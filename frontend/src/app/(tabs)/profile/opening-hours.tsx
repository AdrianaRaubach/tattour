import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Text } from "@/components/AppText";
import Checkbox from "expo-checkbox";
import { router } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/Button";
import { InputItem } from "@/components/InputItem";
import { TimeField } from "@/components/TimeField";
import { api, ApiError, type OpeningHour } from "@/services/api";
import { WEEKDAYS, WEEK_ORDER, formatPrice } from "@/utils/format";
import { FramedScreen } from "@/components/FramedScreen";

type DayForm = {
  openTime: string;
  closeTime: string;
  chargeByDailyRate: boolean;
  dailyRate: string;
  chargeByPercentage: boolean;
  percentageValue: string;
};

const EMPTY_FORM: DayForm = {
  openTime: "",
  closeTime: "",
  chargeByDailyRate: false,
  dailyRate: "",
  chargeByPercentage: false,
  percentageValue: "",
};

function toNumber(value: string): number | null {
  if (!value.trim()) return null;
  const number = Number(value.replace(",", "."));
  return Number.isNaN(number) ? null : number;
}

function toForm(hour: OpeningHour): DayForm {
  return {
    openTime: hour.openTime,
    closeTime: hour.closeTime,
    chargeByDailyRate: hour.dailyRate != null,
    dailyRate: hour.dailyRate != null ? String(hour.dailyRate) : "",
    chargeByPercentage: hour.percentageValue != null,
    percentageValue: hour.percentageValue != null ? String(hour.percentageValue) : "",
  };
}

export default function OpeningHoursScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const [hours, setHours] = useState<Map<number, OpeningHour> | null>(null);
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [form, setForm] = useState<DayForm>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!session?.tattooStudioId) return;
    api.getTattooStudio(session.token, session.tattooStudioId)
      .then((studio) => setHours(new Map(studio.openingHours.map((hour) => [hour.weekday, hour]))))
      .catch((error) => setStatus(error instanceof ApiError ? error.message : "Erro de conexão."));
  }, [session?.tattooStudioId]);

  if (!hours) {
    return (
      <FramedScreen title="Horários e valores">
        <View style={styles.centered}>
          {status ? <Text style={{ color: "red" }}>{status}</Text> : <ActivityIndicator color={theme.backgroundElement} />}
        </View>
      </FramedScreen>
    );
  }

  const update = (changes: Partial<DayForm>) => setForm((current) => ({ ...current, ...changes }));

  function toggleDay(weekday: number) {
    setFormError(null);
    const next = selectedDays.includes(weekday)
      ? selectedDays.filter((day) => day !== weekday)
      : [...selectedDays, weekday];
    setSelectedDays(next);
    if (next.length === 1 && hours!.has(next[0])) setForm(toForm(hours!.get(next[0])!));
  }

  function applyToSelected() {
    const dailyRate = form.chargeByDailyRate ? toNumber(form.dailyRate) : null;
    const percentageValue = form.chargeByPercentage ? toNumber(form.percentageValue) : null;

    if (selectedDays.length === 0) return setFormError("Selecione pelo menos um dia");
    if (!form.openTime || !form.closeTime) return setFormError("Informe o horário de abertura e de fechamento");
    if (form.openTime >= form.closeTime) return setFormError("O horário de abertura deve ser antes do fechamento");
    if (dailyRate == null && percentageValue == null) return setFormError("Informe a diária ou a porcentagem");
    if (percentageValue != null && percentageValue > 100) return setFormError("A porcentagem não pode passar de 100%");

    const next = new Map(hours);
    for (const weekday of selectedDays) {
      next.set(weekday, { weekday, openTime: form.openTime, closeTime: form.closeTime, dailyRate, percentageValue });
    }
    setHours(next);
    setSelectedDays([]);
    setFormError(null);
  }

  function closeSelected() {
    if (selectedDays.length === 0) return setFormError("Selecione pelo menos um dia");
    const next = new Map(hours);
    for (const weekday of selectedDays) next.delete(weekday);
    setHours(next);
    setSelectedDays([]);
    setFormError(null);
  }

  async function save() {
    if (!session?.tattooStudioId) return;
    setSaving(true);
    setStatus(null);
    try {
      await api.updateOpeningHours(session.token, session.tattooStudioId, [...hours!.values()]);
      router.back();
    } catch (error) {
      setStatus(error instanceof ApiError ? error.message : "Erro de conexão.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <FramedScreen title="Horários e valores">
      <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.container}>
        <View style={[styles.card, { backgroundColor: theme.backgroundCard }]}>
          <Text style={[styles.sectionTitle, { color: theme.backgroundElement }]}>Configurar dias</Text>
          <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
            Selecione os dias que têm o mesmo horário e valores, preencha e toque em aplicar.
          </Text>

          <View style={styles.days}>
            {WEEK_ORDER.map((weekday) => {
              const selected = selectedDays.includes(weekday);
              return (
                <Pressable
                  key={weekday}
                  onPress={() => toggleDay(weekday)}
                  style={[styles.day, { borderColor: theme.backgroundElement }, selected && { backgroundColor: theme.backgroundElement }]}
                >
                  <Text style={{ color: selected ? theme.textBtn : theme.text, fontWeight: "700", fontSize: 12 }}>{WEEKDAYS[weekday]}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.row}>
            <TimeField icon="clock" placeholder="Abre" value={form.openTime} onChange={(value) => update({ openTime: value })} />
            <TimeField icon="clock" placeholder="Fecha" value={form.closeTime} onChange={(value) => update({ closeTime: value })} />
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <View style={styles.checkboxRow}>
                <Checkbox
                  value={form.chargeByDailyRate}
                  onValueChange={(value) => update({ chargeByDailyRate: value })}
                  color={form.chargeByDailyRate ? theme.backgroundElement : undefined}
                />
                <Text style={{ color: theme.text }}>Diária</Text>
              </View>
              <InputItem keyboardType="numeric" placeholder="R$ 200" icon="money-bill-wave" editable={form.chargeByDailyRate}
                value={form.dailyRate} onChangeText={(value) => update({ dailyRate: value })} containerStyle={styles.field} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.checkboxRow}>
                <Checkbox
                  value={form.chargeByPercentage}
                  onValueChange={(value) => update({ chargeByPercentage: value })}
                  color={form.chargeByPercentage ? theme.backgroundElement : undefined}
                />
                <Text style={{ color: theme.text }}>Porcentagem</Text>
              </View>
              <InputItem keyboardType="numeric" placeholder="15%" icon="percentage" editable={form.chargeByPercentage}
                value={form.percentageValue} onChangeText={(value) => update({ percentageValue: value })} containerStyle={styles.field} />
            </View>
          </View>

          {formError && <Text style={{ color: "red", textAlign: "center" }}>{formError}</Text>}

          <Button label="Aplicar aos dias selecionados" onPress={applyToSelected} />
          <Pressable onPress={closeSelected} hitSlop={8}>
            <Text style={[styles.link, { color: theme.backgroundElement }]}>Marcar dias selecionados como fechados</Text>
          </Pressable>
        </View>

        <View style={[styles.card, { backgroundColor: theme.backgroundCard }]}>
          <Text style={[styles.sectionTitle, { color: theme.backgroundElement }]}>Semana</Text>
          {WEEK_ORDER.map((weekday) => {
            const hour = hours.get(weekday);
            return (
              <View key={weekday} style={[styles.weekRow, { borderBottomColor: theme.backgroundSelected }]}>
                <Text style={{ color: theme.text, fontWeight: "700", width: 40 }}>{WEEKDAYS[weekday]}</Text>
                {hour ? (
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.text }}>{`${hour.openTime} às ${hour.closeTime}`}</Text>
                    <Text style={{ color: theme.textSecondary, fontSize: 12 }}>{formatPrice(hour.dailyRate, hour.percentageValue)}</Text>
                  </View>
                ) : (
                  <Text style={{ color: theme.textSecondary, flex: 1 }}>Fechado</Text>
                )}
              </View>
            );
          })}
        </View>

        {status && <Text style={{ color: "red", textAlign: "center" }}>{status}</Text>}
        <Button label={saving ? "Salvando..." : "Salvar"} disabled={saving} onPress={save} />
      </KeyboardAwareScrollView>
    </FramedScreen>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 16, gap: 20 },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  card: { borderRadius: 18, padding: 15, gap: 12 },
  sectionTitle: { fontWeight: "700", fontSize: 20 },
  days: { flexDirection: "row", justifyContent: "space-between" },
  day: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row", gap: 10 },
  checkboxRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  field: { marginBottom: 0 },
  link: { textAlign: "center", fontWeight: "600" },
  weekRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8, borderBottomWidth: 1 },
});
