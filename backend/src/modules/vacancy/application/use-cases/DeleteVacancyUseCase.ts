import { VacancyBelongsToAnotherStudio } from "../../domain/errors/VacancyBelongsToAnotherStudio.js";
import { VacancyNotFoundError } from "../../domain/errors/VacancyNotFoundError.js";
import { VacancyRepository } from "../../domain/repositories/VacancyRepository.js";

export class DeleteVacancyUseCase {
    constructor(private readonly vacancyRepository: VacancyRepository) {}

    async execute(tattooStudioId: string, id: string): Promise<void> {
        const existing = await this.vacancyRepository.findById(id);
        if(!existing) {
            throw new VacancyNotFoundError();
        }
        if(tattooStudioId !== existing.tattooStudioId) {
            throw new VacancyBelongsToAnotherStudio();
        }

        await this.vacancyRepository.delete(id);
    }
}