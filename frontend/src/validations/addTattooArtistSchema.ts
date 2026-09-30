import { z } from "zod";

function onlyDigits(value: string) {
    return value.replace(/\D/g, "");
}

export const addTattooArtistSchema = z
    .object({
        kind: z.enum(["tattooArtist"]),
        name: z.string(),
        cpf: z.string(),
        zipCode: z.string().refine((v) => onlyDigits(v).length === 8, "CEP inválido"),
        state: z.string().min(2, "Informe o estado"),
        city: z.string().min(3, "Informe a cidade"),
        neighborhood: z.string().min(3, "Informe o bairro"),
        street: z.string().min(3, "Informe o logradouro"),
        number: z.string().min(1, "Informe número"),
        complement: z.string().optional(),
    })
    .superRefine((data, ctx) => {
        if (data.kind === "tattooArtist") {
            if (!data.name) ctx.addIssue({ code: "custom", path: ["name"], message: "Informe o nome"});
            if (!isValidCpf(onlyDigits(data.cpf))) {
                ctx.addIssue({ code: "custom", path: ["cpf"], message: "CPF inválido"})
            }
        }
    })

export type AddTattooArtistFormValues = z.infer<typeof addTattooArtistSchema>;

function isValidCpf(cpf: string): boolean {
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