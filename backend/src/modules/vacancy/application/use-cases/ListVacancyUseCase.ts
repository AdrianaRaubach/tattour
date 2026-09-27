import type { Vacancy } from "../../domain/entities/Vacancy.js";
import type { VacancyRepository } from "../../domain/repositories/VacancyRepository.js";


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
        infrastructureIds?: string[],
        additionalInformations?: InformationFilter[];
    }): Promise<Vacancy[]> {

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