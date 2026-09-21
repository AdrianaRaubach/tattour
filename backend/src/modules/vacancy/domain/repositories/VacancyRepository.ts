import { Vacancy } from "../entities/Vacancy.js";

export interface VacancyRepository {
    createBatch(vacancies: Vacancy[]): Promise<Vacancy[]>;
}