import type { Vacancy } from "../../domain/entities/Vacancy.js";
import { VacancyNotFoundError } from "../../domain/errors/VacancyNotFoundError.js";
import type { VacancyRepository } from "../../domain/repositories/VacancyRepository.js";

export class GetVacancyUseCase {
    constructor(private readonly vacancyRepository: VacancyRepository){}

    public async execute(vacancyId: string): Promise<Vacancy> {
        const vacancy = await this.vacancyRepository.findById(vacancyId);
        if(!vacancy) {
            throw new VacancyNotFoundError();
            
        }
        return vacancy;
    }
}