import { VacancyNotFoundError } from "../../domain/errors/VacancyNotFoundError.js";
import type { VacancyRepository } from "../../domain/repositories/VacancyRepository.js";
import { Vacancy } from '../../domain/entities/Vacancy.js';
import { TattooStudioNotFoundError } from "../../../tattoo-studio/domain/errors/TattooStudioNotFoundError.js";
import { InvalidInfrastructureError, InvalidVacancyDataError } from "./CreateVacanciesUseCase.js";
import { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import { z } from 'zod';
import { VacancyBelongsToAnotherStudio } from "../../domain/errors/VacancyBelongsToAnotherStudio.js";

const schema = z.object ({
    date: z.string().date("Informe uma data válida."),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, "Informe o horário no formato HH:mm."),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, "Informe o horário no formato HH:mm."),
    percentageValue: z.number().nullable().optional(),
    dailyRate: z.number().nullable().optional(),
    insfrastructureIds: z.array(z.string().uuid())
}).refine(
    (data) => data.percentageValue != null || data.dailyRate != null,
    { message: "Informe ao menos um tipo de cobrança!" }
)

export type UpdateVacancyRequest = { 
    id: string,
    date: string,
    startTime: string,
    endTime: string,
    percentageValue?: number | null,
    dailyRate?: number | null,
    infrastructureIds: string[],
}

export class UpdateVacancyUseCase {
    constructor(
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly vacancyRepository: VacancyRepository
    ) {}

    async execute (tattooStudioId: string, request: UpdateVacancyRequest): Promise<{vacancy: Vacancy}> {
        const studio = await this.tattooStudioRepository.findById(tattooStudioId);
        if (!studio) {
            throw new TattooStudioNotFoundError();
        }
        const existing = await this.vacancyRepository.findById(request.id);
        if(!existing) {
            throw new VacancyNotFoundError();
        }
        if(tattooStudioId !== existing.tattooStudioId) {
            throw new VacancyBelongsToAnotherStudio();
        }

        const result = schema.safeParse(request);
        if (!result.success) {
            throw new InvalidVacancyDataError(result.error.issues[0].message);
        }
        const data = result.data;

        const isValidInfrastructure = data.infrastructureIds.every((id:string) =>
            existing.infrastructureIds.includes(id) ||
            studio.additionalInformation.some(
                (info) => info.id === id && info.kind === "STANDARD_FACILITIES" && info.active
            )
        );

        if (!isValidInfrastructure) {
            throw new InvalidInfrastructureError()
        }
        
        const vacancy = Vacancy.create({
            id: request.id,
            tattooStudioId: existing.tattooStudioId,
            date: new Date(request.date),
            startTime: request.startTime,
            endTime: request.endTime,
            percentageValue: request.percentageValue,
            dailyRate: request.dailyRate,
            infrastructureIds: request.infrastructureIds,
            createdAt: existing.createdAt,
        });

        const updatedVacancy = await this.vacancyRepository.update(vacancy);
        return { vacancy: updatedVacancy };
    }
}