export function isValidCpf(cpf: string): boolean {
    const digits = cpf.replace(/\D/g, "");

    if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) {
        return false;
    }

    const calculateDigit = (base: string): number => {
        let sum = 0;
        let weight = base.length + 1;

        for (const digit of base) {
            sum += Number(digit) * weight;
            weight -= 1;
        }

        const remainder = sum % 11;
        return remainder < 2 ? 0 : 11 - remainder;
    };

    const firstDigit = calculateDigit(digits.slice(0, 9));
    const secondDigit = calculateDigit(digits.slice(0, 9) + firstDigit);

    return digits.slice(9) === `${firstDigit}${secondDigit}`;
}
