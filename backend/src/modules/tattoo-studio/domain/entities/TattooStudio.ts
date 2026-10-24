import { randomUUID } from "node:crypto";
import { z } from "zod";
import { Address } from "../../../../shared/domain/entities/Address.js";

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

export class InvalidTattooStudioDataError extends Error {}
const schema = z.object({
    userId: z.string().uuid("O ID do usuário informado é inválido"),
    cnpj: z.string().refine(isValidCnpj, "Informe um CPF/CNPJ válido."),
    tattooStudioName: z.string().min(3),
})

export type TattooStudioProps = {
    id?: string;
    tattooStudioName: string;
    cnpj: string;
    userId: string;
    address: Address;
    description?: string,
    additionalInformation?: TattooStudioAdditionalInformationItem[],
    capacity?: number;
    openingHours?: OpeningHour[];
    createdAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date | null;
}

export type TattooStudioAdditionalInformationItem = {
    id: string;
    kind: string;
    description: string;
    active: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export type OpeningHour = {
    weekday: number;
    openTime: string;
    closeTime: string;
    dailyRate: number | null;
    percentageValue: number | null;
}

export class TattooStudio {
    public readonly id: string;
    public readonly userId: string;
    public readonly tattooStudioName: string;
    public readonly cnpj: string;
    public readonly address: Address;
    public readonly description: string;
    public readonly additionalInformation: TattooStudioAdditionalInformationItem[];
    public readonly capacity: number;
    public readonly openingHours: OpeningHour[];
    public readonly createdAt: Date;
    public readonly updatedAt: Date;
    public readonly deletedAt: Date | null;

    private constructor(props: Required<TattooStudioProps>) {
        this.id = props.id;
        this.tattooStudioName = props.tattooStudioName;
        this.cnpj = props.cnpj;
        this.userId = props.userId;
        this.address = props.address
        this.description = props.description;
        this.additionalInformation = props.additionalInformation;
        this.capacity = props.capacity;
        this.openingHours = props.openingHours;
        this.createdAt = props.createdAt;
        this.updatedAt = props.updatedAt;
        this.deletedAt = props.deletedAt;
    }


    public static create(props: TattooStudioProps): TattooStudio {

        const resultValidate = schema.safeParse({userId: props.userId, cnpj: props.cnpj, tattooStudioName: props.tattooStudioName});
        const cnpj = props.cnpj.replace(/\D/g, "");

        if(!resultValidate.success) {
            throw new InvalidTattooStudioDataError(resultValidate.error.issues[0].message);
        }
        
        return new TattooStudio({
            id: props.id ?? randomUUID(),
            tattooStudioName: props.tattooStudioName,
            cnpj: cnpj,
            userId: props.userId,
            address: props.address,
            description: props.description ?? "",
            additionalInformation: props.additionalInformation ?? [],
            capacity: props.capacity ?? 1,
            openingHours: props.openingHours ?? [],
            createdAt: props.createdAt ?? new Date,
            updatedAt: props.updatedAt ?? new Date,
            deletedAt: props.deletedAt ?? null,
        })
    }
}