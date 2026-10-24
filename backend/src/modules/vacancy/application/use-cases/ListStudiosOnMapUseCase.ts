import type { ListVacancyFilters, ListVacancyUseCase } from "./ListVacancyUseCase.js";

export type StudioOnMap = {
    id: string;
    tattooStudioName: string;
    latitude: number;
    longitude: number;
    address: { city: string; state: string; neighborhood: string; street: string; number: string };
    vacanciesCount: number;
};

export class ListStudiosOnMapUseCase {
    constructor(private readonly listVacancyUseCase: ListVacancyUseCase) {}

    public async execute(filters: ListVacancyFilters): Promise<StudioOnMap[]> {
        const vacancies = await this.listVacancyUseCase.execute(filters);
        const studios = new Map<string, StudioOnMap>();

        for (const { tattooStudio } of vacancies) {
            const { latitude, longitude, ...address } = tattooStudio.address;
            if (latitude == null || longitude == null) continue;

            const existing = studios.get(tattooStudio.id);
            if (existing) {
                existing.vacanciesCount += 1;
                continue;
            }

            studios.set(tattooStudio.id, {
                id: tattooStudio.id,
                tattooStudioName: tattooStudio.tattooStudioName,
                latitude,
                longitude,
                address,
                vacanciesCount: 1,
            });
        }

        return [...studios.values()];
    }
}
