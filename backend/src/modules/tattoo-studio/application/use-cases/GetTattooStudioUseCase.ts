import type { IdentityRepository } from "../../../identity/domain/repositories/IdentityRepository.js";
import type { TattooStudio } from "../../domain/entities/TattooStudio.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";
import { TattooStudioNotFoundError } from "../../domain/errors/TattooStudioNotFoundError.js"

export type TattooStudioDetails = TattooStudio & { identityVerified: boolean };

export class GetTattooStudioUseCase {
    constructor(
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly identityRepository: IdentityRepository,
    ) {}

    public async execute(tattooStudioId: string): Promise<TattooStudioDetails> {

        const tattooStudio = await this.tattooStudioRepository.findById(tattooStudioId);
        
        if(!tattooStudio) {
            throw new TattooStudioNotFoundError();
        }

        const identity = await this.identityRepository.findStatus(tattooStudio.userId);

        return { ...tattooStudio, identityVerified: identity?.verified ?? false };
    }
}
