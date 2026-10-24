import { z } from "zod";

const stringList = z.preprocess(
    (value) => (value === undefined ? undefined : [value].flat()),
    z.array(z.string().trim().min(1)).optional()
);

export const studioSearchQuerySchema = z.object({
    startDate: z.string().date().optional(),
    endDate: z.string().date().optional(),
    percentageMin: z.coerce.number().optional(),
    percentageMax: z.coerce.number().optional(),
    dailyRateMin: z.coerce.number().optional(),
    dailyRateMax: z.coerce.number().optional(),
    city: z.string().trim().min(1).optional(),
    state: z.string().trim().min(1).optional(),
    structure: stringList,
    amenities: stringList,
    accessibility: stringList,
});

export type StudioSearchQuery = z.infer<typeof studioSearchQuerySchema>;
