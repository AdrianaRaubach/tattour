import type { Vacancy } from "../../domain/entities/Vacancy.js";
import type { VacancyRepository } from "../../domain/repositories/VacancyRepository.js";

export class ListVacancyByDateRangeAndTattooStudioUseCase {
    constructor(private readonly vacancyRepository: VacancyRepository){}

    public async execute(tattooStudioId: string, startDate: string, endDate: string): Promise<Vacancy[]> {
        return await this.vacancyRepository.findByDateRangeAndTattooStudioId(tattooStudioId, startDate, endDate)
    }
}