import { addDays, formatDateBR, toDbDate } from "../../../../shared/domain/dates.js";
import type { Booking, BookingDay, ChargeType } from "../entities/Booking.js";

export const CANCELLATION_TIERS = [
    { minDaysBefore: 7, maxDaysBefore: null, finePercentage: 0 },
    { minDaysBefore: 2, maxDaysBefore: 6, finePercentage: 30 },
    { minDaysBefore: null, maxDaysBefore: 1, finePercentage: 50 },
] as const;

export const NO_SHOW_PERCENTAGE = 50;

export type CancellationTier = {
    period: string;
    finePercentage: number;
    fineAmount: number | null;
};

export type CancellationPolicy = {
    referenceAmount: number | null;
    referenceDescription: string;
    tiers: CancellationTier[];
};

const roundCents = (value: number) => Math.round(value * 100) / 100;

function referenceOf(chargeType: ChargeType, days: BookingDay[], totalAmount: number | null) {
    if (chargeType === "DAILY_RATE" && totalAmount != null) {
        return { amount: totalAmount, description: "valor total das diárias contratadas" };
    }

    const dailyRates = days.map((day) => day.dailyRate).filter((rate): rate is number => rate != null);
    if (dailyRates.length === days.length) {
        return {
            amount: roundCents(dailyRates.reduce((sum, rate) => sum + rate, 0)),
            description: "soma das diárias que o estúdio cobra nos dias reservados",
        };
    }

    return {
        amount: null,
        description: "valor médio de comissões que o estúdio receberia no período, apurado de comum acordo entre as partes",
    };
}

function periodOf(firstDate: string, minDaysBefore: number | null, maxDaysBefore: number | null): string {
    if (maxDaysBefore == null) {
        return `Até ${formatDateBR(addDays(firstDate, -(minDaysBefore ?? 0)))} (${minDaysBefore} dias ou mais antes do início)`;
    }
    if (minDaysBefore == null) {
        return `A partir de ${formatDateBR(addDays(firstDate, -maxDaysBefore))} (menos de 2 dias antes ou durante o período)`;
    }
    return `De ${formatDateBR(addDays(firstDate, -maxDaysBefore))} a ${formatDateBR(addDays(firstDate, -minDaysBefore))} (${minDaysBefore} a ${maxDaysBefore} dias antes do início)`;
}

export function cancellationPolicyOf(chargeType: ChargeType, days: BookingDay[], totalAmount: number | null): CancellationPolicy {
    const firstDate = days.map((day) => day.date).sort()[0];
    const reference = referenceOf(chargeType, days, totalAmount);

    return {
        referenceAmount: reference.amount,
        referenceDescription: reference.description,
        tiers: CANCELLATION_TIERS.map((tier) => ({
            period: periodOf(firstDate, tier.minDaysBefore, tier.maxDaysBefore),
            finePercentage: tier.finePercentage,
            fineAmount: reference.amount != null ? roundCents((reference.amount * tier.finePercentage) / 100) : null,
        })),
    };
}

export type Penalty = {
    percentage: number;
    amount: number | null;
};

function daysUntil(today: string, date: string): number {
    return Math.round((toDbDate(date).getTime() - toDbDate(today).getTime()) / 86_400_000);
}

function penaltyWith(booking: Booking, percentage: number): Penalty {
    const reference = referenceOf(booking.chargeType, booking.days, booking.totalAmount);
    return {
        percentage,
        amount: reference.amount != null ? roundCents((reference.amount * percentage) / 100) : null,
    };
}

export function cancellationPenaltyOf(booking: Booking, today: string): Penalty {
    const firstDate = booking.days.map((day) => day.date).sort()[0];
    const daysBefore = daysUntil(today, firstDate);
    const tier = CANCELLATION_TIERS.find((candidate) =>
        (candidate.minDaysBefore == null || daysBefore >= candidate.minDaysBefore)
        && (candidate.maxDaysBefore == null || daysBefore <= candidate.maxDaysBefore)
    ) ?? CANCELLATION_TIERS[CANCELLATION_TIERS.length - 1];

    return penaltyWith(booking, tier.finePercentage);
}

export function noShowPenaltyOf(booking: Booking): Penalty {
    return penaltyWith(booking, NO_SHOW_PERCENTAGE);
}
