import type { TattooStudio } from "../../domain/entities/TattooStudio.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";

export class ListTattooStudioUseCase {
    constructor(private readonly tattooStudioRepository: TattooStudioRepository) {}

    public async execute(): Promise<TattooStudio[]> {
        return await this.tattooStudioRepository.findAll();
    }
}