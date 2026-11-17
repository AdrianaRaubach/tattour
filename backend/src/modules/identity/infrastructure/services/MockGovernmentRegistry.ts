import { prisma } from "../../../../shared/database/prisma.js";
import { fromDbDate } from "../../../../shared/domain/dates.js";
import type { CitizenCheck } from "../../domain/entities/Identity.js";
import type { FaceAnalyzer } from "../../domain/services/FaceAnalyzer.js";
import type { GovernmentRegistry } from "../../domain/services/GovernmentRegistry.js";

const REFERENCE_TTL_MS = 10 * 60 * 1000;

type ReferenceEmbedding = { embedding: number[]; expiresAt: number };

export class MockGovernmentRegistry implements GovernmentRegistry {
    private readonly references = new Map<string, ReferenceEmbedding>();

    constructor(private readonly faceAnalyzer: FaceAnalyzer) {}

    async checkCitizen(input: { cpf: string; birthDate: string }): Promise<CitizenCheck> {
        const rows = await prisma.$queryRaw<{ birth_date: Date; situation: string }[]>`
            SELECT birth_date, situation FROM gov_mock.citizen WHERE cpf = ${input.cpf}
        `;
        const citizen = rows[0];
        if (!citizen) {
            return { exists: false, regular: false, birthDateMatches: false };
        }

        return {
            exists: true,
            regular: citizen.situation === "REGULAR",
            birthDateMatches: fromDbDate(citizen.birth_date) === input.birthDate,
        };
    }

    async compareFace(input: { cpf: string; image: Buffer }): Promise<{ similarity: number }> {
        const reference = await this.referenceEmbedding(input.cpf);
        if (!reference) {
            return { similarity: 0 };
        }

        const probe = await this.faceAnalyzer.analyze(input.image);
        if (probe.faceCount !== 1 || probe.embedding.length === 0) {
            return { similarity: 0 };
        }

        return { similarity: await this.faceAnalyzer.similarity(reference, probe.embedding) };
    }

    private async referenceEmbedding(cpf: string): Promise<number[] | null> {
        const cached = this.references.get(cpf);
        if (cached && cached.expiresAt > Date.now()) {
            return cached.embedding;
        }

        const rows = await prisma.$queryRaw<{ face_photo: Uint8Array }[]>`
            SELECT face_photo FROM gov_mock.citizen WHERE cpf = ${cpf}
        `;
        if (!rows[0]) {
            return null;
        }

        const analysis = await this.faceAnalyzer.analyze(Buffer.from(rows[0].face_photo));
        if (analysis.faceCount === 0 || analysis.embedding.length === 0) {
            return null;
        }

        this.references.set(cpf, { embedding: analysis.embedding, expiresAt: Date.now() + REFERENCE_TTL_MS });
        return analysis.embedding;
    }
}
