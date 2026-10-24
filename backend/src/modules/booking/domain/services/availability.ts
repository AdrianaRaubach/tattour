import type { OpeningHour } from "../../../tattoo-studio/domain/entities/TattooStudio.js";
import { weekdayOf } from "../../../../shared/domain/dates.js";

export type DayAvailability = {
    date: string;
    open: boolean;
    openTime: string | null;
    closeTime: string | null;
    dailyRate: number | null;
    percentageValue: number | null;
    remaining: number;
};

export function computeAvailability(
    studio: { capacity: number; openingHours: OpeningHour[] },
    dates: string[],
    occupied: Map<string, number> = new Map()
): DayAvailability[] {
    const hoursByWeekday = new Map(studio.openingHours.map((hour) => [hour.weekday, hour]));

    return dates.map((date) => {
        const hour = hoursByWeekday.get(weekdayOf(date));
        if (!hour) {
            return { date, open: false, openTime: null, closeTime: null, dailyRate: null, percentageValue: null, remaining: 0 };
        }
        return {
            date,
            open: true,
            openTime: hour.openTime,
            closeTime: hour.closeTime,
            dailyRate: hour.dailyRate,
            percentageValue: hour.percentageValue,
            remaining: Math.max(studio.capacity - (occupied.get(date) ?? 0), 0),
        };
    });
}
