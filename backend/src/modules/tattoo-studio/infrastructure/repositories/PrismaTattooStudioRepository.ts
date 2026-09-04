import { prisma } from "../../../../shared/database/prisma.js";
import type { Prisma } from "@prisma/client";
import type { TattooStudio } from "../../domain/entities/TattooStudio.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";

function toDomain(row: any): TattooStudio {
    return {
        id: row.id,
        userId: row.userId,
        tattooStudioName: row.tattooStudioName,
        cpfOrCnpj: row.cpfOrCnpj,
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
export class PrismaTattooStudioRepository implements TattooStudioRepository {
    async create(studio: TattooStudio): Promise<TattooStudio> {
        const row = await prisma.tattooStudio.create({
            data: {
                id: studio.id,
                user: { connect: {id: studio.userId} },
                tattooStudioName: studio.tattooStudioName,
                cpfOrCnpj: studio.cpfOrCnpj,
                address: {
                    create: {
                        zipCode: studio.address.zipCode,
                        state: studio.address.state,
                        city: studio.address.city,
                        neighborhood: studio.address.neighborhood,
                        street: studio.address.street,
                        number: studio.address.number,
                        complement: studio.address.complement,
                        createdAt: studio.address.createdAt,
                        updatedAt: studio.address.updatedAt,
                    }
                },
                createdAt: studio.createdAt,
                updatedAt: studio.updatedAt,
            },
            include: { address: true },
        });
        return toDomain(row);
    }

    async update(studio: TattooStudio): Promise<TattooStudio> {
        const row = await prisma.tattooStudio.update({
            where: { id: studio.id },
            data: {
                user: { connect: { id: studio.userId } },
                tattooStudioName: studio.tattooStudioName,
                cpfOrCnpj: studio.cpfOrCnpj,
                address: {
                    update: {
                        zipCode: studio.address.zipCode,
                        state: studio.address.state,
                        city: studio.address.city,
                        neighborhood: studio.address.neighborhood,
                        street: studio.address.street,
                        number: studio.address.number,
                        complement: studio.address.complement,
                        createdAt: studio.address.createdAt,
                        updatedAt: studio.address.updatedAt,
                    }
                },
                updatedAt: studio.updatedAt,
            },
            include: { address: true },
        });
        return toDomain(row);
    }

    async delete(id: string): Promise<void> {
        await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
            const deleted = await tx.tattooStudio.delete({ where: { id }});
            await tx.address.delete({ where: { id: deleted.addressId }});
        })
        return;
    }

    async findById(id: string): Promise<TattooStudio | null> {
        const row = await prisma.tattooStudio.findUnique({ 
            where: { id },
            include: { address: true }
        });
        return row ? toDomain(row) : null;
    }

    async findByUserId(userId: string): Promise<TattooStudio | null> {
        const row = await prisma.tattooStudio.findUnique({
            where: { userId },
            include: { address: true }
        });
        return row ? toDomain(row) : null;
    }

    async findAll(): Promise<TattooStudio[]> {
        const rows = await prisma.tattooStudio.findMany({
            include: { address: true }
        })
        return rows.map(toDomain)
    }
    
    async findByCpfOrCnpj(cpfOrCnpj: string): Promise<TattooStudio | null> {
        const row = await prisma.tattooStudio.findUnique({ 
            where: { cpfOrCnpj },
            include: { address: true }
        });
        return row ? toDomain(row) : null;
    }

}
