import type { TattooStudio } from "../../domain/entities/TattooStudio.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";
import { TattooStudioNotFoundError } from "../../domain/errors/TattooStudioNotFoundError.js"

export class GetTattooStudioUseCase {
    constructor(private readonly tattooStudioRepository: TattooStudioRepository) {}

    public async execute(tattooStudioId: string): Promise<TattooStudio | null> {

        const tattooStudio = await this.tattooStudioRepository.findById(tattooStudioId);
        
        if(!tattooStudio) {
            throw new TattooStudioNotFoundError();
        }

        return tattooStudio;
    }
}
