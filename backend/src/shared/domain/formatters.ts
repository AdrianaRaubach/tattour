const BRAZIL_TIME_ZONE = "America/Sao_Paulo";

const WEEKDAY_NAMES = [
    "Domingo",
    "Segunda-feira",
    "Terça-feira",
    "Quarta-feira",
    "Quinta-feira",
    "Sexta-feira",
    "Sábado",
];

const digitsOf = (value: string) => value.replace(/\D/g, "");

export function formatCpf(value: string): string {
    const digits = digitsOf(value);
    if (digits.length !== 11) return value;
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

export function formatCnpj(value: string): string {
    const digits = digitsOf(value);
    if (digits.length !== 14) return value;
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
}

export function formatZipCode(value: string): string {
    const digits = digitsOf(value);
    if (digits.length !== 8) return value;
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function formatCurrency(value: number): string {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })
        .format(value)
        .replace(/ /g, " ");
}

export function formatDateTimeBR(date: Date): string {
    return new Intl.DateTimeFormat("pt-BR", {
        timeZone: BRAZIL_TIME_ZONE,
        dateStyle: "short",
        timeStyle: "short",
    }).format(date);
}

export function weekdayName(weekday: number): string {
    return WEEKDAY_NAMES[weekday] ?? "";
}
