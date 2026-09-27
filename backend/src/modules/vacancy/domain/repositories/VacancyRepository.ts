import { Vacancy } from "../entities/Vacancy.js";

export type InformationFilter = { kind: string; description: string };

export type VacancyFilters = {
    startDate?: string;
    endDate?: string;
    percentageMin?: number;
    percentageMax?: number;
    dailyRateMin?: number;
    dailyRateMax?: number;
    infrastructure?: string[];
    studioInformations?: InformationFilter[];
};

export interface VacancyRepository {
    createBatch(vacancies: Vacancy[]): Promise<Vacancy[]>;
    update(vacancy: Vacancy): Promise<Vacancy>;
    delete(id: string): Promise<void>;
    findById(id: string): Promise<Vacancy | null>;
    findByTattooStudioId(tattooStudioId: string): Promise<Vacancy[]>;
    findByFilters(filters: VacancyFilters): Promise<Vacancy[]>;
    findByDateRangeAndTattooStudioId(tattooStudioId: string, startDate: string, endDate: string): Promise<Vacancy[]>;
}