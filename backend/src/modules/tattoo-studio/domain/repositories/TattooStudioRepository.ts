import { TattooStudioInformationKind } from "@prisma/client";
import { TattooStudio } from "../entities/TattooStudio.js";

export interface TattooStudioRepository {
    create(studio: TattooStudio): Promise<TattooStudio>;
    update(studio: TattooStudio): Promise<TattooStudio>;
    delete(id: string): Promise<void>;
    findById(id: string): Promise<TattooStudio | null>;
    findByUserId(userId: string): Promise<TattooStudio | null>;
    findAll(): Promise<TattooStudio[]>;
    findByCnpj(cnpj: string): Promise<TattooStudio | null>;
    updateInformation(
        tattooStudioId: string,
        description: string,
        additionalInformation: { kind: TattooStudioInformationKind; description: string }[]
    ): Promise<void>;
}