import { z } from "zod";

export const vacancyFiltersQuerySchema = z.object({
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
