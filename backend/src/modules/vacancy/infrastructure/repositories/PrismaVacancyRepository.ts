import { prisma } from "../../../../shared/database/prisma.js";
import type { Vacancy } from "../../domain/entities/Vacancy.js";
import type { VacancyRepository } from "../../domain/repositories/VacancyRepository.js";
import type { TattooStudioInformationKind } from "@prisma/client";
import type { VacancyFilters } from "../../domain/repositories/VacancyRepository.js";

function toDomain(row: any): Vacancy {
    return {
        id: row.id,
        date: row.date,
        startTime: row.startTime,
        endTime: row.endTime,
        percentageValue: row.percentageValue != null ? Number(row.percentageValue) : null,
        dailyRate: row.dailyRate != null ? Number(row.dailyRate) : null,
        tattooStudioId: row.tattooStudioId,
        infrastructureIds: (row.infrastructure ?? []).map((item: any) => item.id),
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
    }
}

export class PrismaVacancyRepository implements VacancyRepository {
    async createBatch(vacancies: Vacancy[]): Promise<Vacancy[]> {
        const created = await prisma.$transaction(
            vacancies.map((vacancy) => 
                prisma.vacancy.create({
                    data: {
                        id: vacancy.id,
                        date: vacancy.date,
                        startTime: vacancy.startTime,
                        endTime: vacancy.endTime,
                        percentageValue: vacancy.percentageValue,
                        dailyRate: vacancy.dailyRate,
                        tattooStudio: { connect: { id: vacancy.tattooStudioId } },
                        infrastructure: { connect: vacancy.infrastructureIds.map((id) => ({ id })) },
                        createdAt: vacancy.createdAt,
                        updatedAt: vacancy.updatedAt,
                    },
                    include: { infrastructure: true }
                })
            )
        )
        return created.map(toDomain);
    }

    async update(vacancy: Vacancy): Promise<Vacancy> {
        const row = await prisma.vacancy.update({
                where: { id: vacancy.id },
                data: {
                    date: vacancy.date,
                    startTime: vacancy.startTime,
                    endTime: vacancy.endTime,
                    percentageValue: vacancy.percentageValue,
                    dailyRate: vacancy.dailyRate,
                    infrastructure: { set: vacancy.infrastructureIds.map((id) => ({ id })) },
                    updatedAt: vacancy.updatedAt,
                },
                include: { infrastructure: true }
            })
        return toDomain(row);
    }

    async delete(id: string): Promise<void> {
        await prisma.vacancy.delete({ where: { id }});
        return; 
    }
    
    async findByFilters(
        filters: VacancyFilters
    ): Promise<Vacancy[]> {
        const {
            startDate, endDate, percentageMin, percentageMax, dailyRateMin, dailyRateMax, infrastructure = [], studioInformations = [],
        } = filters;
        const rows = await prisma.vacancy.findMany({
            where: {
                date: {
                    gte: startDate ? new Date(startDate) : undefined,
                    lte: endDate ? new Date(endDate) : undefined
                },
                percentageValue: {
                    gte: percentageMin,
                    lte: percentageMax
                },
                dailyRate: {
                    gte: dailyRateMin,
                    lte: dailyRateMax
                },
                tattooStudio: {
                    deletedAt: null,
                },
                AND: [
                    ...(infrastructure).map((description) => ({
                        infrastructure: {
                            some: {
                                kind: "STANDARD_FACILITIES" as const,
                                description: { equals: description, mode: "insensitive" as const },
                            }
                        }
                    })),
                    ...(studioInformations).map(({ kind, description }) => ({
                        tattooStudio: {
                            additionalInformation: {
                                some: {
                                    kind: kind as TattooStudioInformationKind,
                                    description: { equals: description, mode: "insensitive" as const },
                                    active: true
                                }
                            }
                        }
                    })),
                ],
            },
            include: { infrastructure: true }
        })
        return rows.map(toDomain)
    }

    async findByDateRangeAndTattooStudioId(
        tattooStudioId: string,
        startDate: string,
        endDate: string
    ): Promise<Vacancy[]> {
            const rows = await prisma.vacancy.findMany({
            where: {
                tattooStudioId,
                date: {
                    gte: new Date(startDate),
                    lte: new Date(endDate)
                },
            },
            orderBy: { date: 'asc'},
            include: { infrastructure: true }
        });
        return rows.map(toDomain);
    }

    async findById(id: string): Promise<Vacancy | null> {
        const row = await prisma.vacancy.findFirst({
            where: { id },
            include: { infrastructure: true }
        })
        return row ? toDomain(row) : null;
    }

    async findByTattooStudioId(tattooStudioId: string): Promise<Vacancy[]> {
        const rows = await prisma.vacancy.findMany({
            where: { tattooStudioId },
            include: { infrastructure: true }
        });
        return rows.map(toDomain);
    }
}
