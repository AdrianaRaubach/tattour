import type { OpeningHour } from "@/services/api";

export const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatPrice(dailyRate: number | null, percentageValue: number | null): string {
  const parts: string[] = [];
  if (dailyRate != null) parts.push(`${formatCurrency(dailyRate)} / diária`);
  if (percentageValue != null) parts.push(`${percentageValue}% de comissão`);
  return parts.join(" ou ");
}

export function formatRegion(city: string, state: string): string {
  const formattedCity = city
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
  return `${formattedCity}, ${state.toUpperCase()}`;
}

export function formatDateBR(date: string): string {
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
}

export function toDateParam(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export type OpeningHourGroup = OpeningHour & { label: string };

function sameSchedule(a: OpeningHour, b: OpeningHour): boolean {
  return a.openTime === b.openTime && a.closeTime === b.closeTime
    && a.dailyRate === b.dailyRate && a.percentageValue === b.percentageValue;
}

function rangeLabel(weekdays: number[]): string {
  const first = WEEKDAYS[weekdays[0]];
  const last = WEEKDAYS[weekdays[weekdays.length - 1]];
  if (weekdays.length === 1) return first;
  if (weekdays.length === 2) return `${first} e ${last}`;
  return `${first} a ${last}`;
}

export function groupOpeningHours(openingHours: OpeningHour[]): OpeningHourGroup[] {
  const byWeekday = new Map(openingHours.map((hour) => [hour.weekday, hour]));
  const groups: { weekdays: number[]; hour: OpeningHour }[] = [];

  for (const weekday of WEEK_ORDER) {
    const hour = byWeekday.get(weekday);
    const previous = groups[groups.length - 1];
    const previousWeekday = previous?.weekdays[previous.weekdays.length - 1];
    const isNextDay = previous && WEEK_ORDER.indexOf(weekday) === WEEK_ORDER.indexOf(previousWeekday) + 1;

    if (!hour) continue;
    if (previous && isNextDay && sameSchedule(previous.hour, hour)) {
      previous.weekdays.push(weekday);
    } else {
      groups.push({ weekdays: [weekday], hour });
    }
  }

  return groups.map(({ weekdays, hour }) => ({ ...hour, label: rangeLabel(weekdays) }));
}
