import { randomUUID } from "node:crypto";
import { z } from "zod";

export class InvalidAddressDataError extends Error {}

function isValidZipCode(zipCode: string): boolean {
    const digits = zipCode.replace(/\D/g,"")
    return digits.length === 8;
};

const schema = z.object({
    zipCode: z.string().refine(isValidZipCode, "Digite um cep válido!"),
    state: z.string().min(2),
    city: z.string().min(3),
    neighborhood: z.string().min(3),
    street: z.string().min(3),
    number: z.string().min(1),
});

export type AddressProps = {
    id?: string;
    zipCode: string;
    state: string;
    city: string;
    neighborhood: string;
    street: string;
    number: string;
    complement?: string;
    latitude?: number | null;
    longitude?: number | null;
    createdAt?: Date;
    updatedAt?: Date;
};

export class Address {
    public readonly id: string;
    public readonly zipCode: string;
    public readonly state: string;
    public readonly city: string;
    public readonly neighborhood: string;
    public readonly street: string;
    public readonly number: string;
    public readonly complement: string;
    public readonly latitude: number | null;
    public readonly longitude: number | null;
    public readonly createdAt: Date;
    public readonly updatedAt: Date;


    private constructor(props: Required<AddressProps>) {
        this.id = props.id;
        this.zipCode = props.zipCode;
        this.state = props.state;
        this.city = props.city;
        this.neighborhood = props.neighborhood;
        this.street = props.street;
        this.number = props.number;
        this.complement = props.complement;
        this.latitude = props.latitude;
        this.longitude = props.longitude;
        this.createdAt = props.createdAt;
        this.updatedAt = props.updatedAt;
    }

    public static create(props: AddressProps): Address {
        const state = props.state.trim();
        const city = props.city.trim();
        const neighborhood = props.neighborhood.trim();
        const street = props.street.trim();
        const number = props.number.trim();
        const complement = props.complement?.trim();
        const zipCode = props.zipCode.replace(/\D/g, "");
        
        const resultValidate = schema.safeParse({ state, city, neighborhood, street, number, zipCode});
        if (!resultValidate.success) {
            throw new InvalidAddressDataError(resultValidate.error.issues[0].message);
        }

        return new Address({
            id: props.id ?? randomUUID(),
            state,
            city,
            neighborhood,
            street,
            number,
            complement: props.complement ?? "",
            latitude: props.latitude ?? null,
            longitude: props.longitude ?? null,
            zipCode,
            createdAt: props.createdAt ?? new Date(),
            updatedAt: props.updatedAt ?? new Date()
        })

    }

}