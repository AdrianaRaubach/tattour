import { TattooStudio } from "../entities/TattooStudio.js";

export interface TattooStudioRepository {
    create(studio: TattooStudio): Promise<TattooStudio>;
    update(studio: TattooStudio): Promise<TattooStudio>;
    delete(id: string): Promise<void>;
    findById(id: string): Promise<TattooStudio | null>;
    findByUserId(userId: string): Promise<TattooStudio | null>;
    findAll(): Promise<TattooStudio[]>;
    findByCpfOrCnpj(cpf: string): Promise<TattooStudio | null>;
}