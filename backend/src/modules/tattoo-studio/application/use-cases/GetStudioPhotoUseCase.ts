import type { StudioPhotoFile } from "../../domain/entities/StudioEnvironment.js";
import { StudioPhotoNotFoundError } from "../../domain/errors/StudioPhotoErrors.js";
import type { StudioEnvironmentRepository } from "../../domain/repositories/StudioEnvironmentRepository.js";

export class GetStudioPhotoUseCase {
    constructor(private readonly studioEnvironmentRepository: StudioEnvironmentRepository) {}

    async execute(photoId: string): Promise<StudioPhotoFile> {
        const photo = await this.studioEnvironmentRepository.findPhotoFile(photoId);
        if (!photo) {
            throw new StudioPhotoNotFoundError();
        }
        return photo;
    }
}
