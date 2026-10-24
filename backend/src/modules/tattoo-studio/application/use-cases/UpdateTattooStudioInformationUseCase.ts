import { z } from "zod";

import { TattooStudioNotFoundError } from "../../domain/errors/TattooStudioNotFoundError.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";

export type UpdateTattooStudioInformationRequest = {
    id: string,
    description: string,
    capacity: number,
    additionalInformation: Array<{ kind: string; description: string }>;
};

export class InvalidTattooStudioInformationError extends Error {}

const schema = z.object({
    description: z.string().min(1, "Informe a descrição do estúdio"),
    capacity: z.coerce.number({ message: "Informe quantos tatuadores o estúdio recebe por dia" })
        .int("A capacidade deve ser um número inteiro")
        .min(1, "O estúdio precisa receber pelo menos 1 tatuador por dia"),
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
            capacity: request.capacity,
            additionalInformation: request.additionalInformation
        });

        if (!result.success) {
            throw new InvalidTattooStudioInformationError(result.error.issues[0].message);
        }

        await this.tattooStudioRepository.updateInformation(
            request.id,
            result.data.description,
            result.data.capacity,
            result.data.additionalInformation
        );
    }
}