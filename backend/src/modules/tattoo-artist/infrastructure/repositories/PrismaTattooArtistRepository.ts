import { prisma } from "../../../../shared/database/prisma.js";
import type { Prisma } from "@prisma/client";
import type { TattooArtist } from "../../domain/entities/TattooArtist.js";
import type { TattooArtistRepository } from "../../domain/repositories/TattooArtistRepository.js";

function toDomain(row: any): TattooArtist {
    return {
        id: row.id,
        userId: row.userId,
        name: row.name,
        cpf: row.cpf,
        address: {
            id: row.address.id,
            zipCode: row.address.zipCode,
            state: row.address.state,
            city: row.address.city,
            neighborhood: row.address.neighborhood,
            street: row.address.street,
            number: row.address.number,
            complement: row.address.complement,
            createdAt: row.address.createdAt,
            updatedAt: row.address.updatedAt,
        },
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
    };
}
export class PrismaTattooArtistRepository implements TattooArtistRepository {
    async create(artist: TattooArtist): Promise<TattooArtist> {
        const row = await prisma.tattooArtist.create({
            data: {
                id: artist.id,
                user: { connect: {id: artist.userId} },
                name: artist.name,
                cpf: artist.cpf,
                address: {
                    create: {
                        zipCode: artist.address.zipCode,
                        state: artist.address.state,
                        city: artist.address.city,
                        neighborhood: artist.address.neighborhood,
                        street: artist.address.street,
                        number: artist.address.number,
                        complement: artist.address.complement,
                        createdAt: artist.address.createdAt,
                        updatedAt: artist.address.updatedAt,
                    }
                },
                createdAt: artist.createdAt,
                updatedAt: artist.updatedAt,
            },
            include: { address: true },
        });
        return toDomain(row);
    }

    async update(artist: TattooArtist): Promise<TattooArtist> {
        const row = await prisma.tattooArtist.update({
            where: { id: artist.id },
            data: {
                user: { connect: { id: artist.userId } },
                name: artist.name,
                cpf: artist.cpf,
                address: {
                    update: {
                        zipCode: artist.address.zipCode,
                        state: artist.address.state,
                        city: artist.address.city,
                        neighborhood: artist.address.neighborhood,
                        street: artist.address.street,
                        number: artist.address.number,
                        complement: artist.address.complement,
                        createdAt: artist.address.createdAt,
                        updatedAt: artist.address.updatedAt,
                    }
                },
                updatedAt: artist.updatedAt,
            },
            include: { address: true },
        });
        return toDomain(row);
    }

    async delete(id: string): Promise<void> {
        await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
            const deleted = await tx.tattooArtist.delete({ where: { id }});
            await tx.address.delete({ where: { id: deleted.addressId }});
        })
        return;
    }

    async findById(id: string): Promise<TattooArtist | null> {
        const row = await prisma.tattooArtist.findUnique({ 
            where: { id },
            include: { address: true }
        });
        return row ? toDomain(row) : null;
    }

    async findByUserId(userId: string): Promise<TattooArtist | null> {
        const row = await prisma.tattooArtist.findUnique({
            where: { userId },
            include: { address: true }
        });
        return row ? toDomain(row) : null;
    }

    async findAll(): Promise<TattooArtist[]> {
        const rows = await prisma.tattooArtist.findMany({
            include: { address: true }
        })
        return rows.map(toDomain)
    }
    
    async findByCpf(cpf: string): Promise<TattooArtist | null> {
        const row = await prisma.tattooArtist.findUnique({ 
            where: { cpf },
            include: { address: true }
        });
        return row ? toDomain(row) : null;
    }

}
