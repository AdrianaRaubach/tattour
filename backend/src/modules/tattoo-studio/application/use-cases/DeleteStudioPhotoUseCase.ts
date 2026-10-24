import { StudioPhotoNotFoundError } from "../../domain/errors/StudioPhotoErrors.js";
import type { StudioEnvironmentRepository } from "../../domain/repositories/StudioEnvironmentRepository.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";
import { assertStudioOwner } from "../studioPhotoSupport.js";

export class DeleteStudioPhotoUseCase {
    constructor(
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly studioEnvironmentRepository: StudioEnvironmentRepository,
    ) {}

    async execute(request: { photoId: string; userId: string }): Promise<void> {
        const tattooStudioId = await this.studioEnvironmentRepository.findPhotoStudioId(request.photoId);
        if (!tattooStudioId) {
            throw new StudioPhotoNotFoundError();
        }
        await assertStudioOwner(this.tattooStudioRepository, request.userId, tattooStudioId);

        await this.studioEnvironmentRepository.deletePhoto(request.photoId);
    }
}
