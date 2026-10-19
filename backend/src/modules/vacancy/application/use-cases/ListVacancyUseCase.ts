import type { Vacancy } from "../../domain/entities/Vacancy.js";
import type { VacancyRepository, VacancyWithStudio } from "../../domain/repositories/VacancyRepository.js";


const STANDARD = "STANDARD_FACILITIES";
type InformationFilter = { kind: string, description: string };

export class ListVacancyUseCase {
    constructor(private readonly vacancyRepository: VacancyRepository){};

    public async execute(filters: {
        startDate?: string,
        endDate?: string,
        percentageMin?: number,
        percentageMax?: number,
        dailyRateMin?: number,
        dailyRateMax?: number,
        city?: string,
        state?: string,
        additionalInformations?: InformationFilter[];
    }): Promise<VacancyWithStudio[]> {

        const items = filters.additionalInformations ?? [];
        const infrastructure = items.filter((i) => i.kind === STANDARD).map((i) => i.description);
        const studioInformations = items.filter((i) => i.kind !== STANDARD);
    
        return this.vacancyRepository.findByFilters({
            ...filters,
            infrastructure,
            studioInformations,
        });
    }
}