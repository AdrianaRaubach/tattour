import { TattooStudioInformationKind } from "@prisma/client";
import { OpeningHour, TattooStudio } from "../entities/TattooStudio.js";

export type TattooStudioSearchFilters = {
    ids?: string[];
    city?: string;
    state?: string;
    percentageMin?: number;
    percentageMax?: number;
    dailyRateMin?: number;
    dailyRateMax?: number;
    information?: { kind: TattooStudioInformationKind; description: string }[];
};

export interface TattooStudioRepository {
    create(studio: TattooStudio): Promise<TattooStudio>;
    update(studio: TattooStudio): Promise<TattooStudio>;
    delete(id: string): Promise<void>;
    findById(id: string): Promise<TattooStudio | null>;
    findByUserId(userId: string): Promise<TattooStudio | null>;
    findAll(): Promise<TattooStudio[]>;
    findByCnpj(cnpj: string): Promise<TattooStudio | null>;
    search(filters: TattooStudioSearchFilters): Promise<TattooStudio[]>;
    updateInformation(
        tattooStudioId: string,
        description: string,
        capacity: number,
        additionalInformation: { kind: TattooStudioInformationKind; description: string }[]
    ): Promise<void>;
    replaceOpeningHours(tattooStudioId: string, openingHours: OpeningHour[]): Promise<void>;
}
