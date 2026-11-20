function onlyDigits(value: string): string {
    return value.replace(/\D/g, "");
}

export function maskCpf(value: string): string {
    return onlyDigits(value)
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function maskCnpj(value: string): string {
    return onlyDigits(value)
        .slice(0, 14)
        .replace(/(\d{2})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1/$2")
        .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
}

export function maskCep(value: string): string {
    return onlyDigits(value)
        .slice(0, 8)
        .replace(/(\d{5})(\d)/, "$1-$2");
}

export function maskDate(value: string): string {
    return onlyDigits(value)
        .slice(0, 8)
        .replace(/(\d{2})(\d)/, "$1/$2")
        .replace(/(\d{2})(\d)/, "$1/$2");
}

export function maskedDateToIso(masked: string): string | null {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(masked);
    if (!match) return null;

    const [, day, month, year] = match;
    const iso = `${year}-${month}-${day}`;
    const date = new Date(`${iso}T00:00:00.000Z`);

    return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso ? null : iso;
}
