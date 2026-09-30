import { z } from "zod";

function onlyDigits(value: string) {
    return value.replace(/\D/g, "");
}

export const registerSchema = z
    .object({
        kind: z.enum(["tattooArtist", "tattooStudio"]),
        name: z.string(),
        cpf: z.string(),
        tattooStudioName: z.string(),
        cnpj: z.string(),
        email: z.string().min(1, "Informe o e-mail").email("E-mail inválido"),
        password: z
            .string()
            .min(8, "A senha deve ter ao menos 8 caracteres")
            .regex(/[a-z]/, "A senha deve ter ao menos uma letra minúscula")
            .regex(/[A-Z]/, "A senha deve ter ao menos uma letra maiúscula")
            .regex(/[^A-Za-z0-9]/, "A senha deve ter ao menos um caractere especial"),
        confirmPassword: z.string(),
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
        if (data.kind === "tattooStudio") {
            if (!data.tattooStudioName) ctx.addIssue({ code: "custom", path: ["tattooStudioName"], message: "Informe o nome do estúdio"});
            if (!isValidCnpj(onlyDigits(data.cnpj))) {
                ctx.addIssue({ code: "custom", path: ["cnpj"], message: "CNPJ inválido"})
            }
        }
        if (data.password !== data.confirmPassword) {
            ctx.addIssue({ code: "custom", path: ["confirmPassword"], message: "As senhas não coincidem"})
        }
        if (!data.confirmPassword) {
            ctx.addIssue({ code: "custom", path: ["confirmPassword"], message: "Confirme a senha"})
        }
    })

export type RegisterFormValues = z.infer<typeof registerSchema>;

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