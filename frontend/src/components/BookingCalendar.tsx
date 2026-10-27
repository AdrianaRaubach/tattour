import { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import { FontAwesome6 } from "@expo/vector-icons";
import { useTheme } from "@/hooks/use-theme";
import type { ChargeType, DayAvailability } from "@/services/api";
import { WEEKDAYS } from "@/utils/format";

const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export function isSelectable(day: DayAvailability | undefined, chargeType: ChargeType): boolean {
  if (!day || !day.open || day.remaining === 0) return false;
  return (chargeType === "DAILY_RATE" ? day.dailyRate : day.percentageValue) != null;
}

function monthKey(date: string): number {
  const [year, month] = date.split("-").map(Number);
  return year * 12 + (month - 1);
}

function toDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

interface BookingCalendarProps {
  availability: DayAvailability[];
  chargeType: ChargeType;
  start?: string;
  end?: string;
  onSelectDate: (date: string) => void;
}

export function BookingCalendar({ availability, chargeType, start, end, onSelectDate }: BookingCalendarProps) {
  const theme = useTheme();
  const byDate = useMemo(() => new Map(availability.map((day) => [day.date, day])), [availability]);
  const firstMonth = availability.length > 0 ? monthKey(availability[0].date) : 0;
  const lastMonth = availability.length > 0 ? monthKey(availability[availability.length - 1].date) : 0;
  const [current, setCurrent] = useState(firstMonth);

  const year = Math.floor(current / 12);
  const month = current % 12;
  const leadingBlanks = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => toDate(year, month, index + 1)),
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => setCurrent(current - 1)} disabled={current <= firstMonth} hitSlop={8}>
          <FontAwesome6 name="chevron-left" size={16} color={current <= firstMonth ? theme.textSecondary : theme.backgroundElement} />
        </Pressable>
        <Text style={[styles.month, { color: theme.backgroundElement }]}>{`${MONTHS[month]} ${year}`}</Text>
        <Pressable onPress={() => setCurrent(current + 1)} disabled={current >= lastMonth} hitSlop={8}>
          <FontAwesome6 name="chevron-right" size={16} color={current >= lastMonth ? theme.textSecondary : theme.backgroundElement} />
        </Pressable>
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map((weekday) => (
          <Text key={weekday} style={[styles.cell, styles.weekday, { color: theme.text }]}>{weekday}</Text>
        ))}
        {cells.map((date, index) => {
          if (!date) return <View key={`blank-${index}`} style={styles.cell} />;

          const selectable = isSelectable(byDate.get(date), chargeType);
          const isEdge = date === start || date === end;
          const inRange = start != null && end != null && date > start && date < end && selectable;

          return (
            <Pressable
              key={date}
              disabled={!selectable}
              onPress={() => onSelectDate(date)}
              style={[
                styles.cell,
                inRange && { backgroundColor: theme.backgroundSelected },
                isEdge && { backgroundColor: theme.backgroundElement, borderRadius: 20 },
              ]}
            >
              <Text
                style={{
                  color: isEdge || inRange ? theme.textBtn : selectable ? theme.text : theme.textSecondary,
                  fontWeight: isEdge ? "700" : "400",
                  textDecorationLine: selectable ? "none" : "line-through",
                  opacity: selectable ? 1 : 0.5,
                }}
              >
                {Number(date.slice(8))}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 8 },
  month: { fontSize: 16, fontWeight: "700" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: { width: `${100 / 7}%`, height: 38, alignItems: "center", justifyContent: "center" },
  weekday: { fontWeight: "700", fontSize: 12, textAlign: "center", textAlignVertical: "center" },
});
