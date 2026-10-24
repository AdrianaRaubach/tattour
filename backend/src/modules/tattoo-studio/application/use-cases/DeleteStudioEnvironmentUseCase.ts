import { StudioEnvironmentNotFoundError } from "../../domain/errors/StudioPhotoErrors.js";
import type { StudioEnvironmentRepository } from "../../domain/repositories/StudioEnvironmentRepository.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";
import { assertStudioOwner } from "../studioPhotoSupport.js";

export class DeleteStudioEnvironmentUseCase {
    constructor(
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly studioEnvironmentRepository: StudioEnvironmentRepository,
    ) {}

    async execute(request: { environmentId: string; userId: string }): Promise<void> {
        const environment = await this.studioEnvironmentRepository.findById(request.environmentId);
        if (!environment) {
            throw new StudioEnvironmentNotFoundError();
        }
        await assertStudioOwner(this.tattooStudioRepository, request.userId, environment.tattooStudioId);

        await this.studioEnvironmentRepository.delete(environment.id);
    }
}
