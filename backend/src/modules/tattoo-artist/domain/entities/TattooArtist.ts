import { randomUUID } from "node:crypto";
import { z } from "zod";
import { Address } from "../../../../shared/domain/entities/Address.js";

export class InvalidTattooArtistDataError extends Error {}
const schema = z.object({
    userId: z.string().uuid("O ID do usuário informado é inválido")
})

export type TattooArtistProps = {
    id?: string;
    userId: string;
    address: Address;
    createdAt?: Date;
    updatedAt?: Date;
}

export class TattooArtist {
    public readonly id: string;
    public readonly userId: string;
    public readonly address: Address;
    public readonly createdAt: Date;
    public readonly updatedAt: Date;

    private constructor(props: Required<TattooArtistProps>) {
        this.id = props.id;
        this.userId = props.userId;
        this.address = props.address
        this.createdAt = props.createdAt;
        this.updatedAt = props.updatedAt;
    }


    public static create(props: TattooArtistProps): TattooArtist {

        const resultValidate = schema.safeParse({userId: props.userId});
        if(!resultValidate.success) {
            throw new InvalidTattooArtistDataError(resultValidate.error.issues[0].message);
        }
        
        return new TattooArtist({
            id: props.id ?? randomUUID(),
            userId: props.userId,
            address: props.address,
            createdAt: props.createdAt ?? new Date,
            updatedAt: props.updatedAt ?? new Date,
        })
    }
}