import type { Request, Response } from "express";
import { ListVacancyUseCase } from "../../../application/use-cases/ListVacancyUseCase.js";
import { z } from "zod";

const querySchema = z.object({
    startDate: z.string().date().optional(),
    endDate: z.string().date().optional(),
    percentageMin: z.coerce.number().optional(),
    percentageMax: z.coerce.number().optional(),
    dailyRateMin: z.coerce.number().optional(),
    dailyRateMax: z.coerce.number().optional(),
    city: z.string().trim().min(1).optional(),
    state: z.string().trim().min(1).optional(),
    additionalInformations: z.array(
        z.object({
            kind: z.enum(["STANDARD_FACILITIES", "AMENITIES", "ACCESSIBILITY"]),
            description: z.string(),
        })
    ).optional(),
});

export class ListVacancyController { 
    constructor( private readonly listVacancyUseCase: ListVacancyUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        const result = querySchema.safeParse(request.query);
        
        if(!result.success) {
            return response.status(400).json({ message: result.error.issues[0].message })
        }

        try {
            const listVacancies = await this.listVacancyUseCase.execute(
                result.data
            )
            return response.status(200).json(listVacancies)
        } catch (error) {

            return response.status(500).json({ message: "Ocorreu um erro inexperado no servidor, tente novamente mais tarde"})
        }
    }
}