import { z } from "zod";
import { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import { VacancyRepository } from "../../domain/repositories/VacancyRepository.js";
import { Vacancy } from "../../domain/entities/Vacancy.js";
import { TattooStudioNotFoundError } from "../../../tattoo-studio/domain/errors/TattooStudioNotFoundError.js";

const commonFields = {
    startTime: z.string().regex(/^\d{2}:\d{2}$/, "Informe o horário no formato HH:mm."),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, "Informe o horário no formato HH:mm."),
    quantityPerDate: z.number().int().positive("Informe uma quantidade de vagas válida"),
    percentageValue: z.number().nullable().optional(),
    dailyRate: z.number().nullable().optional(),
    infrastructureIds: z.array(z.string().uuid())
}

const schema = z.discriminatedUnion("dateMode", [
    z.object({ dateMode: z.literal("ALL_DAYS"), startDate: z.string(), endDate: z.string(), ...commonFields }),
    z.object({ dateMode: z.literal("BUSINESS_DAYS"), startDate: z.string(), endDate: z.string(), ...commonFields }),
    z.object({ dateMode: z.literal("SPECIFIC_DATES"), dates: z.array(z.string()).min(1), ...commonFields }),

]).refine(
    (data) => data.percentageValue != null || data.dailyRate != null,
    { message: "Informe ao menos um tipo de cobrança!" }
)

export class InvalidInfrastructureError extends Error {
    constructor() {
        super("Uma ou mais estruturas informadas são inválidas para este estúdio")
    }
}

export class InvalidVacancyDataError extends Error {}

export class CreateVacanciesUseCase {
    constructor(
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly vacancyRepository: VacancyRepository
    ) {}

    async execute(tattooStudioId: string, request: unknown): Promise<Vacancy[]> {
        const studio = await this.tattooStudioRepository.findById(tattooStudioId);
        if (!studio) {
            throw new TattooStudioNotFoundError();
        }

        const result = schema.safeParse(request);
        if (!result.success) {
            throw new InvalidVacancyDataError(result.error.issues[0].message);
        }
        const data = result.data;

        const isValidInfrastructure = data.infrastructureIds.every((id:string) => 
            studio.additionalInformation.some((info:any) => info.id === id && info.kind && info.active === "STANDARD_FACILITIES")
        );
        if (!isValidInfrastructure) {
            throw new InvalidInfrastructureError()
        }

        const dates = this.generateDates(data);

        const vacancies: Vacancy[] = [];
        for (const date of dates) {
            for (let i = 0; i< data.quantityPerDate; i++) {
                vacancies.push(Vacancy.create({
                    date,
                    startTime: data.startTime,
                    endTime: data.endTime,
                    percentageValue: data.percentageValue,
                    dailyRate: data.dailyRate,
                    tattooStudioId,
                    infrastructureIds: data.infrastructureIds
                }))
            }
        }

        return this.vacancyRepository.createBatch(vacancies);
    }

    private generateDates(data: z.infer<typeof schema>): Date[] {
        if (data.dateMode === "SPECIFIC_DATES") {
            return data.dates.map((d:string) => new Date(d));
        }

        const dates: Date[] = [];
        const current = new Date(data.startDate)
        const end = new Date(data.endDate)

        while (current <= end) {
            const dayOfWeek = current.getUTCDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

            if (data.dateMode === "ALL_DAYS" || !isWeekend) {
                dates.push(new Date(current));
            }

            current.setUTCDate(current.getUTCDate() + 1)
        }
        return dates;
    }
}