import { z } from "zod";
import { ForbiddenError } from "../../../../shared/errors/ForbiddenError.js";
import { TattooStudioNotFoundError } from "../../domain/errors/TattooStudioNotFoundError.js";
import type { OpeningHour } from "../../domain/entities/TattooStudio.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";

export class InvalidOpeningHoursError extends Error {}

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Informe o horário no formato HH:MM");

const schema = z.array(
    z.object({
        weekday: z.number().int().min(0).max(6, "Dia da semana inválido"),
        openTime: time,
        closeTime: time,
        dailyRate: z.number().positive("A diária deve ser maior que zero").max(999999.99).nullable().optional(),
        percentageValue: z.number().positive("A porcentagem deve ser maior que zero").max(100, "A porcentagem não pode passar de 100%").nullable().optional(),
    })
    .refine((hour) => hour.openTime < hour.closeTime, "O horário de abertura deve ser antes do fechamento")
    .refine((hour) => hour.dailyRate != null || hour.percentageValue != null, "Informe a diária ou a porcentagem de cada dia")
)
.refine((hours) => new Set(hours.map((hour) => hour.weekday)).size === hours.length, "Cada dia da semana só pode aparecer uma vez");

export type UpdateOpeningHoursRequest = {
    tattooStudioId: string;
    userId: string;
    openingHours: unknown;
};

export class UpdateOpeningHoursUseCase {
    constructor(private readonly tattooStudioRepository: TattooStudioRepository) {}

    async execute(request: UpdateOpeningHoursRequest): Promise<OpeningHour[]> {
        const studio = await this.tattooStudioRepository.findById(request.tattooStudioId);
        if (!studio) {
            throw new TattooStudioNotFoundError();
        }
        if (studio.userId !== request.userId) {
            throw new ForbiddenError("Só o próprio estúdio pode alterar seus horários");
        }

        const result = schema.safeParse(request.openingHours);
        if (!result.success) {
            throw new InvalidOpeningHoursError(result.error.issues[0].message);
        }

        const openingHours = result.data
            .map((hour) => ({
                weekday: hour.weekday,
                openTime: hour.openTime,
                closeTime: hour.closeTime,
                dailyRate: hour.dailyRate ?? null,
                percentageValue: hour.percentageValue ?? null,
            }))
            .sort((a, b) => a.weekday - b.weekday);

        await this.tattooStudioRepository.replaceOpeningHours(studio.id, openingHours);
        return openingHours;
    }
}
