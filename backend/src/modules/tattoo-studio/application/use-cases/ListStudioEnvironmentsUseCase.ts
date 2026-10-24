import type { StudioEnvironment } from "../../domain/entities/StudioEnvironment.js";
import { TattooStudioNotFoundError } from "../../domain/errors/TattooStudioNotFoundError.js";
import type { StudioEnvironmentRepository } from "../../domain/repositories/StudioEnvironmentRepository.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";

export class ListStudioEnvironmentsUseCase {
    constructor(
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly studioEnvironmentRepository: StudioEnvironmentRepository,
    ) {}

    async execute(tattooStudioId: string): Promise<StudioEnvironment[]> {
        const studio = await this.tattooStudioRepository.findById(tattooStudioId);
        if (!studio) {
            throw new TattooStudioNotFoundError();
        }
        return this.studioEnvironmentRepository.findByTattooStudioId(studio.id);
    }
}
