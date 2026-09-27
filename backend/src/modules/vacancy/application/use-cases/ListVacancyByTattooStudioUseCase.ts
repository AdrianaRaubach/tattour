import type { Vacancy } from "../../domain/entities/Vacancy.js";
import type { VacancyRepository } from "../../domain/repositories/VacancyRepository.js";

export class ListVacancyByTattooStudioUseCase {
    constructor(private readonly vacancyRepository: VacancyRepository){}

    public async execute(tattooStudioId: string): Promise<Vacancy[]> {
        return await this.vacancyRepository.findByTattooStudioId(tattooStudioId)
    }
}