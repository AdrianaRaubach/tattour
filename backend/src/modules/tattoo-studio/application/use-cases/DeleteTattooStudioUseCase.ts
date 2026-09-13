import { TattooStudioNotFoundError } from "../../domain/errors/TattooStudioNotFoundError.js";
import { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";

export class DeleteTattooStudioUseCase {
    constructor(private readonly tatooStudioRepository: TattooStudioRepository) {}

    async execute(id: string): Promise<void> {
        const existing = await this.tatooStudioRepository.findById(id);
        if (!existing) {
            throw new TattooStudioNotFoundError();
        }

        await this.tatooStudioRepository.delete(id);
    }
}