const BRAZIL_TIME_ZONE = "America/Sao_Paulo";

export function todayInBrazil(): string {
    return new Intl.DateTimeFormat("en-CA", { timeZone: BRAZIL_TIME_ZONE }).format(new Date());
}

export function toDbDate(date: string): Date {
    return new Date(`${date}T00:00:00.000Z`);
}

export function fromDbDate(date: Date): string {
    return date.toISOString().slice(0, 10);
}

export function weekdayOf(date: string): number {
    return toDbDate(date).getUTCDay();
}

export function addDays(date: string, days: number): string {
    const result = toDbDate(date);
    result.setUTCDate(result.getUTCDate() + days);
    return fromDbDate(result);
}

export function eachDate(from: string, to: string): string[] {
    const dates: string[] = [];
    for (let current = from; current <= to; current = addDays(current, 1)) {
        dates.push(current);
    }
    return dates;
}

export function isValidDate(date: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    if (Number.isNaN(toDbDate(date).getTime())) return false;
    return fromDbDate(toDbDate(date)) === date;
}

export function formatDateBR(date: string): string {
    const [year, month, day] = date.split("-");
    return `${day}/${month}/${year}`;
}
