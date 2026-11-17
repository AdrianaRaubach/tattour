import type { CitizenCheck } from "../entities/Identity.js";

export interface GovernmentRegistry {
    checkCitizen(input: { cpf: string; birthDate: string }): Promise<CitizenCheck>;
    compareFace(input: { cpf: string; image: Buffer }): Promise<{ similarity: number }>;
}
