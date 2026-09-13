import { z } from "zod";

import { TattooStudioNotFoundError } from "../../domain/errors/TattooStudioNotFoundError.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";

export type UpdateTattooStudioInformationRequest = {
    id: string,
    description: string,
    additionalInformation: Array<{ kind: string; description: string }>;
};

export class InvalidTattooStudioInformationError extends Error {}

const schema = z.object({
    description: z.string().min(1, "Informe a descrição do estúdio"),
    additionalInformation: z.array(
        z.object({
            kind: z.enum(["STANDARD_FACILITIES", "AMENITIES", "ACCESSIBILITY"], {
                message: "Tipo inválido"
            }),
            description: z.string().min(1, "Informe a informação adicional")
        })
    )
})

export class UpdateTattooStudioInformationUseCase {
    constructor(private readonly tattooStudioRepository: TattooStudioRepository){}

    async execute(request: UpdateTattooStudioInformationRequest): Promise<void> {
        const existing = await this.tattooStudioRepository.findById(request.id);
        if (!existing) {
            throw new TattooStudioNotFoundError();
        }

        const result = schema.safeParse({
            description: request.description,
            additionalInformation: request.additionalInformation
        });

        if (!result.success) {
            throw new InvalidTattooStudioInformationError(result.error.issues[0].message);
        }

        await this.tattooStudioRepository.updateInformation(
            request.id,
            result.data.description,
            result.data.additionalInformation
        );
    }
}