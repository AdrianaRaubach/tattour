import { z } from "zod";

function onlyDigits(value: string) {
    return value.replace(/\D/g, "");
}

export const addTattooStudioSchema = z
    .object({
        kind: z.enum(["tattooStudio"]),
        tattooStudioName: z.string(),
        cnpj: z.string(),
        zipCode: z.string().refine((v) => onlyDigits(v).length === 8, "CEP inválido"),
        state: z.string().min(2, "Informe o estado"),
        city: z.string().min(3, "Informe a cidade"),
        neighborhood: z.string().min(3, "Informe o bairro"),
        street: z.string().min(3, "Informe o logradouro"),
        number: z.string().min(1, "Informe número"),
        complement: z.string().optional(),
    })
    .superRefine((data, ctx) => {
        if (data.kind === "tattooStudio") {
            if (!data.tattooStudioName) ctx.addIssue({ code: "custom", path: ["tattooStudioName"], message: "Informe o nome do estúdio"});
            if (!isValidCnpj(onlyDigits(data.cnpj))) {
                ctx.addIssue({ code: "custom", path: ["cnpj"], message: "CNPJ inválido"})
            }
        }
    })

export type AddTattooStudioValues = z.infer<typeof addTattooStudioSchema>;

function isValidCnpj(cnpj: string): boolean {
    const digits = cnpj.replace(/\D/g, "");

    if (digits.length !== 14 || /(\d)\1{13}$/.test(digits)) {
        return false
    }

    const calculateDigit = (base: string): number => {
        const weights = base.length === 12
            ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
            : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

        let sum = 0;
        for (let i = 0; i < base.length; i++) {
            sum += Number(base[i]) * weights[i];
        }

        const remainder = sum % 11;
        return remainder < 2 ? 0 : 11 - remainder;
    };

    const firstDigit = calculateDigit(digits.slice(0, 12));
    const secondDigit = calculateDigit(digits.slice(0, 12) + firstDigit);

    return digits.slice(12) === `${firstDigit}${secondDigit}`;
}