import { prisma } from "../../../../shared/database/prisma.js";
import type { Vacancy } from "../../domain/entities/Vacancy.js";
import type { VacancyRepository } from "../../domain/repositories/VacancyRepository.js";

function toDomain(row: any): Vacancy {
    return {
        id: row.id,
        date: row.date,
        startTime: row.startTime,
        endTime: row.endTime,
        percentageValue: row.percentageValue,
        dailyRate: row.dailyRate,
        tattooStudioId: row.tattooStudioId,
        infrastructureIds: (row.infrastructureIds ?? []).map((item: any) => item.id),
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

}
