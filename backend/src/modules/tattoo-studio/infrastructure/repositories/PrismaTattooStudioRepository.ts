import { prisma } from "../../../../shared/database/prisma.js";
import type { TattooStudioInformationKind } from "@prisma/client";
import type { Prisma } from "@prisma/client";
import type { OpeningHour, TattooStudio } from "../../domain/entities/TattooStudio.js";
import type { TattooStudioRepository, TattooStudioSearchFilters } from "../../domain/repositories/TattooStudioRepository.js";

const fullInclude = {
    address: true,
    additionalInformation: true,
    openingHours: { orderBy: { weekday: "asc" } },
} satisfies Prisma.TattooStudioInclude;

function toDomain(row: any): TattooStudio {
    return {
        id: row.id,
        userId: row.userId,
        tattooStudioName: row.tattooStudioName,
        cnpj: row.cnpj,
        description: row.description,
        address: {
            id: row.address.id,
            zipCode: row.address.zipCode,
            state: row.address.state,
            city: row.address.city,
            neighborhood: row.address.neighborhood,
            street: row.address.street,
            number: row.address.number,
            complement: row.address.complement,
            latitude: row.address.latitude,
            longitude: row.address.longitude,
            createdAt: row.address.createdAt,
            updatedAt: row.address.updatedAt,

        },
        additionalInformation: (row.additionalInformation ?? []).map((item: any) => ({
            id: item.id,
            kind: item.kind,
            description: item.description,
            active: item.active,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,

        })),
        capacity: row.capacity,
        openingHours: (row.openingHours ?? []).map((item: any) => ({
            weekday: item.weekday,
            openTime: item.openTime,
            closeTime: item.closeTime,
            dailyRate: item.dailyRate != null ? Number(item.dailyRate) : null,
            percentageValue: item.percentageValue != null ? Number(item.percentageValue) : null,
        })),
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        deletedAt: row.deletedAt,

    };
}
export class PrismaTattooStudioRepository implements TattooStudioRepository {
    async create(studio: TattooStudio): Promise<TattooStudio> {
        const row = await prisma.tattooStudio.create({
            data: {
                id: studio.id,
                user: { connect: {id: studio.userId} },
                tattooStudioName: studio.tattooStudioName,
                cnpj: studio.cnpj,
                description: studio.description,
                address: {
                    create: {
                        zipCode: studio.address.zipCode,
                        state: studio.address.state,
                        city: studio.address.city,
                        neighborhood: studio.address.neighborhood,
                        street: studio.address.street,
                        number: studio.address.number,
                        complement: studio.address.complement,
                        latitude: studio.address.latitude,
                        longitude: studio.address.longitude,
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
                cnpj: studio.cnpj,
                description: studio.description,
                address: {
                    update: {
                        zipCode: studio.address.zipCode,
                        state: studio.address.state,
                        city: studio.address.city,
                        neighborhood: studio.address.neighborhood,
                        street: studio.address.street,
                        number: studio.address.number,
                        complement: studio.address.complement,
                        latitude: studio.address.latitude,
                        longitude: studio.address.longitude,
                        createdAt: studio.address.createdAt,
                        updatedAt: studio.address.updatedAt,
                    }
                },
                updatedAt: studio.updatedAt,
                deletedAt: studio.deletedAt,

            },
            include: { address: true },
        });
        return toDomain(row);
    }

    async delete(id: string): Promise<void> {
        await prisma.tattooStudio.update({
            where: { id },
            data: { deletedAt: new Date() }
        })
        return;
    }

    async findById(id: string): Promise<TattooStudio | null> {
        const row = await prisma.tattooStudio.findFirst({ 
            where: { id, deletedAt: null },
            include: fullInclude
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
            where: { deletedAt: null },
            include: { address: true }
        })
        return rows.map(toDomain)
    }
    
    async findByCnpj(cnpj: string): Promise<TattooStudio | null> {
        const row = await prisma.tattooStudio.findUnique({ 
            where: { cnpj },
            include: { address: true }
        });
        return row ? toDomain(row) : null;
    }

    async search(filters: TattooStudioSearchFilters): Promise<TattooStudio[]> {
        const { ids, city, state, percentageMin, percentageMax, dailyRateMin, dailyRateMax, information = [] } = filters;

        const priceConditions: Prisma.TattooStudioWhereInput[] = [];
        if (percentageMin != null || percentageMax != null) {
            priceConditions.push({ openingHours: { some: { percentageValue: { gte: percentageMin, lte: percentageMax } } } });
        }
        if (dailyRateMin != null || dailyRateMax != null) {
            priceConditions.push({ openingHours: { some: { dailyRate: { gte: dailyRateMin, lte: dailyRateMax } } } });
        }

        const rows = await prisma.tattooStudio.findMany({
            where: {
                deletedAt: null,
                ...(ids ? { id: { in: ids } } : { openingHours: { some: {} } }),
                address: {
                    city: city ? { equals: city, mode: "insensitive" } : undefined,
                    state: state ? { equals: state, mode: "insensitive" } : undefined,
                },
                ...(priceConditions.length > 0 ? { OR: priceConditions } : {}),
                AND: information.map(({ kind, description }) => ({
                    additionalInformation: {
                        some: { kind, active: true, description: { equals: description, mode: "insensitive" } },
                    },
                })),
            },
            include: fullInclude,
            orderBy: { tattooStudioName: "asc" },
        });
        return rows.map(toDomain);
    }

    async replaceOpeningHours(tattooStudioId: string, openingHours: OpeningHour[]): Promise<void> {
        await prisma.$transaction([
            prisma.tattooStudioOpeningHour.deleteMany({ where: { tattooStudioId } }),
            prisma.tattooStudioOpeningHour.createMany({
                data: openingHours.map((hour) => ({ tattooStudioId, ...hour })),
            }),
        ]);
    }

    async updateInformation(
        tattooStudioId: string,
        description: string,
        capacity: number,
        additionalInformation: { kind: TattooStudioInformationKind; description: string}[]
    ): Promise<void> {

        const keyOf = (item: { kind: string; description: string }) =>
            `${item.kind}:${item.description.trim().toLocaleLowerCase()}`;

        const incoming = new Map(
            additionalInformation.map((item) => [
                keyOf(item),
                { kind: item.kind, description: item.description.trim() },
            ])
        );
        
        await prisma.$transaction(async (tx) => {
            await tx.tattooStudio.update({
                where: { id: tattooStudioId },
                data: { description, capacity },
            });

            const existing = await tx.tattooStudioAdditionalInformation.findMany({
                where: { tattooStudioId },
            });

            const existingByKey = new Map(existing.map((item) => [keyOf(item), item]));

            const toDeactivate = existing
                .filter((item) => item.active && !incoming.has(keyOf(item)))
                .map((item) => item.id);
                
            const toReactivate = [...incoming.keys()]
                .map((key) => existingByKey.get(key))
                .filter((item) => item && !item.active)
                .map((item) => item!.id)

            const toCreate = [...incoming]
            .filter(([key]) => !existingByKey.has(key))
            .map(([,item]) => ({ tattooStudioId, ...item }));
            
            if(toDeactivate.length) {
                await tx.tattooStudioAdditionalInformation.updateMany({
                    where: { id: { in: toDeactivate } }, data: { active: false },
                });
            }
            
            if(toReactivate.length) {
                await tx.tattooStudioAdditionalInformation.updateMany({
                    where: { id: { in: toReactivate } }, data: { active: true },
                });
            }

            if(toCreate.length) {
                await tx.tattooStudioAdditionalInformation.createMany({ data: toCreate });
            }
            
        })
    
    }

}
