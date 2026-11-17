import { z } from "zod";
import { isValidDate, todayInBrazil } from "../../../shared/domain/dates.js";
import { isValidCpf } from "../../../shared/domain/validators/cpf.js";
import { InvalidIdentityDataError } from "../domain/errors/IdentityErrors.js";

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const MIN_AGE_YEARS = 18;

const imageSchema = z.object({
    mimeType: z.literal("image/jpeg", { message: "Envie as fotos em JPEG" }),
    base64: z.string().min(1, "Foto vazia"),
});

const schema = z.object({
    challengeId: z.string().uuid("Desafio inválido"),
    cpf: z.string().refine(isValidCpf, "Informe um CPF válido"),
    birthDate: z.string().refine(isValidDate, "Informe uma data de nascimento válida"),
    frontal: imageSchema,
    action: imageSchema,
});

export type VerifyIdentityInput = {
    challengeId: string;
    cpf: string;
    birthDate: string;
    frontal: Buffer;
    action: Buffer;
};

function ageIn(birthDate: string, today: string): number {
    const [birthYear, birthMonth, birthDay] = birthDate.split("-").map(Number);
    const [year, month, day] = today.split("-").map(Number);
    const hadBirthday = month > birthMonth || (month === birthMonth && day >= birthDay);
    return year - birthYear - (hadBirthday ? 0 : 1);
}

function toImage(base64: string): Buffer {
    const data = Buffer.from(base64, "base64");
    if (data.length === 0) {
        throw new InvalidIdentityDataError("Foto inválida");
    }
    if (data.length > MAX_IMAGE_BYTES) {
        throw new InvalidIdentityDataError("Cada foto pode ter no máximo 3 MB");
    }
    if (data[0] !== 0xff || data[1] !== 0xd8) {
        throw new InvalidIdentityDataError("Envie as fotos em JPEG");
    }
    return data;
}

export function parseVerifyIdentityInput(input: unknown): VerifyIdentityInput {
    const result = schema.safeParse(input);
    if (!result.success) {
        throw new InvalidIdentityDataError(result.error.issues[0].message);
    }

    const { challengeId, cpf, birthDate, frontal, action } = result.data;
    const today = todayInBrazil();
    if (birthDate >= today) {
        throw new InvalidIdentityDataError("Informe uma data de nascimento válida");
    }
    if (ageIn(birthDate, today) < MIN_AGE_YEARS) {
        throw new InvalidIdentityDataError("É preciso ter 18 anos ou mais");
    }

    return {
        challengeId,
        cpf: cpf.replace(/\D/g, ""),
        birthDate,
        frontal: toImage(frontal.base64),
        action: toImage(action.base64),
    };
}
