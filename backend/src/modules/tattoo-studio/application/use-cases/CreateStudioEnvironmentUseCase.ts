import { z } from "zod";
import type { StudioEnvironment } from "../../domain/entities/StudioEnvironment.js";
import { InvalidStudioPhotoError } from "../../domain/errors/StudioPhotoErrors.js";
import { TattooStudioNotFoundError } from "../../domain/errors/TattooStudioNotFoundError.js";
import type { StudioEnvironmentRepository } from "../../domain/repositories/StudioEnvironmentRepository.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";
import { assertStudioOwner, parsePhotos } from "../studioPhotoSupport.js";

const nameSchema = z.string({ message: "Informe o nome do ambiente" })
    .trim()
    .min(2, "O nome do ambiente deve ter pelo menos 2 letras")
    .max(60, "O nome do ambiente deve ter no máximo 60 letras");

export class CreateStudioEnvironmentUseCase {
    constructor(
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly studioEnvironmentRepository: StudioEnvironmentRepository,
    ) {}

    async execute(request: { tattooStudioId: string; userId: string; name: unknown; photos: unknown }): Promise<StudioEnvironment> {
        const studio = await this.tattooStudioRepository.findById(request.tattooStudioId);
        if (!studio) {
            throw new TattooStudioNotFoundError();
        }
        await assertStudioOwner(this.tattooStudioRepository, request.userId, studio.id);

        const name = nameSchema.safeParse(request.name);
        if (!name.success) {
            throw new InvalidStudioPhotoError(name.error.issues[0].message);
        }

        return this.studioEnvironmentRepository.create(studio.id, name.data, parsePhotos(request.photos));
    }
}
