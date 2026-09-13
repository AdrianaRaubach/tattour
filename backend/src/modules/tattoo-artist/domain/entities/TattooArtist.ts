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

export class InvalidTattooArtistDataError extends Error {}
const schema = z.object({
    userId: z.string().uuid("O ID do usuário informado é inválido"),
    cpf: z.string().refine(isValidCpf, "Informe um CPF válido."),
    name: z.string().min(3),
})

export type TattooArtistProps = {
    id?: string;
    name: string;
    cpf: string;
    userId: string;
    address: Address;
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date | null;
}

export class TattooArtist {
    public readonly id: string;
    public readonly userId: string;
    public readonly name: string;
    public readonly cpf: string;
    public readonly address: Address;
    public readonly createdAt: Date;
    public readonly updatedAt: Date;
    public readonly deletedAt: Date | null;

    private constructor(props: Required<TattooArtistProps>) {
        this.id = props.id;
        this.name = props.name;
        this.cpf = props.cpf;
        this.userId = props.userId;
        this.address = props.address
        this.createdAt = props.createdAt;
        this.updatedAt = props.updatedAt;
        this.deletedAt = props.deletedAt;
    }


    public static create(props: TattooArtistProps): TattooArtist {

        const resultValidate = schema.safeParse({userId: props.userId, cpf: props.cpf, name: props.name});
        const cpf = props.cpf.replace(/\D/g, "");

        if(!resultValidate.success) {
            throw new InvalidTattooArtistDataError(resultValidate.error.issues[0].message);
        }
        
        return new TattooArtist({
            id: props.id ?? randomUUID(),
            name: props.name,
            cpf: cpf,
            userId: props.userId,
            address: props.address,
            createdAt: props.createdAt ?? new Date,
            updatedAt: props.updatedAt ?? new Date,
            deletedAt: props.deletedAt ?? null,

        })
    }
}