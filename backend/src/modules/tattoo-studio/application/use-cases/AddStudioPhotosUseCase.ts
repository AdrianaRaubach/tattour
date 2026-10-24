import type { StudioEnvironment } from "../../domain/entities/StudioEnvironment.js";
import { StudioEnvironmentNotFoundError } from "../../domain/errors/StudioPhotoErrors.js";
import type { StudioEnvironmentRepository } from "../../domain/repositories/StudioEnvironmentRepository.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";
import { assertStudioOwner, parsePhotos } from "../studioPhotoSupport.js";

export class AddStudioPhotosUseCase {
    constructor(
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly studioEnvironmentRepository: StudioEnvironmentRepository,
    ) {}

    async execute(request: { environmentId: string; userId: string; photos: unknown }): Promise<StudioEnvironment> {
        const environment = await this.studioEnvironmentRepository.findById(request.environmentId);
        if (!environment) {
            throw new StudioEnvironmentNotFoundError();
        }
        await assertStudioOwner(this.tattooStudioRepository, request.userId, environment.tattooStudioId);

        return this.studioEnvironmentRepository.addPhotos(environment.id, parsePhotos(request.photos));
    }
}
