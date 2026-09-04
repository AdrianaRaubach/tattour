import { randomUUID } from "node:crypto";
import { z } from "zod";
import { Address } from "../../../../shared/domain/entities/Address.js";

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

function isValidCpfOrCnpj(cpfOrCnpj: string): boolean {
    const digits = cpfOrCnpj.replace(/\D/g, "");
    if (digits.length === 11) {
        return isValidCpf(digits);
    }
    if (digits.length === 14) {
        return isValidCnpj(digits)
    }
    return false;
}

export class InvalidTattooStudioDataError extends Error {}
const schema = z.object({
    userId: z.string().uuid("O ID do usuário informado é inválido"),
    cpfOrCnpj: z.string().refine(isValidCpfOrCnpj, "Informe um CPF/CNPJ válido."),
    tattooStudioName: z.string().min(3),
})

export type TattooStudioProps = {
    id?: string;
    tattooStudioName: string;
    cpfOrCnpj: string;
    userId: string;
    address: Address;
    createdAt?: Date;
    updatedAt?: Date;
}

export class TattooStudio {
    public readonly id: string;
    public readonly userId: string;
    public readonly tattooStudioName: string;
    public readonly cpfOrCnpj: string;
    public readonly address: Address;
    public readonly createdAt: Date;
    public readonly updatedAt: Date;

    private constructor(props: Required<TattooStudioProps>) {
        this.id = props.id;
        this.tattooStudioName = props.tattooStudioName;
        this.cpfOrCnpj = props.cpfOrCnpj;
        this.userId = props.userId;
        this.address = props.address
        this.createdAt = props.createdAt;
        this.updatedAt = props.updatedAt;
    }


    public static create(props: TattooStudioProps): TattooStudio {

        const resultValidate = schema.safeParse({userId: props.userId, cpfOrCnpj: props.cpfOrCnpj, tattooStudioName: props.tattooStudioName});
        const cpfOrCnpj = props.cpfOrCnpj.replace(/\D/g, "");

        if(!resultValidate.success) {
            throw new InvalidTattooStudioDataError(resultValidate.error.issues[0].message);
        }
        
        return new TattooStudio({
            id: props.id ?? randomUUID(),
            tattooStudioName: props.tattooStudioName,
            cpfOrCnpj: cpfOrCnpj,
            userId: props.userId,
            address: props.address,
            createdAt: props.createdAt ?? new Date,
            updatedAt: props.updatedAt ?? new Date,
        })
    }
}