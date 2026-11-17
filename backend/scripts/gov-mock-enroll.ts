import { readFile } from "node:fs/promises";
import { prisma } from "../src/shared/database/prisma.js";
import { isValidDate } from "../src/shared/domain/dates.js";
import { isValidCpf } from "../src/shared/domain/validators/cpf.js";

const SITUATIONS = ["REGULAR", "PENDENTE", "SUSPENSA", "CANCELADA", "NULA"];

function readArgs(argv: string[]): Record<string, string> {
    const args: Record<string, string> = {};
    for (let index = 0; index < argv.length; index += 2) {
        const key = argv[index];
        if (!key.startsWith("--") || argv[index + 1] === undefined) {
            throw new Error(`Argumento inválido: ${key}`);
        }
        args[key.slice(2)] = argv[index + 1];
    }
    return args;
}

function usage(): never {
    console.error(
        "Uso: npm run gov-mock:enroll -- --cpf 52998224725 --name \"Nome Completo\" --birth 1990-05-21 --photo scripts/gov-mock-photos/foto.jpg [--situation REGULAR]",
    );
    process.exit(1);
}

async function main(): Promise<void> {
    const args = readArgs(process.argv.slice(2));
    const cpf = (args.cpf ?? "").replace(/\D/g, "");
    const name = (args.name ?? "").trim();
    const birth = args.birth ?? "";
    const situation = (args.situation ?? "REGULAR").toUpperCase();

    if (!isValidCpf(cpf) || name.length < 3 || !isValidDate(birth) || !args.photo || !SITUATIONS.includes(situation)) {
        usage();
    }

    const photo = await readFile(args.photo);
    if (photo[0] !== 0xff || photo[1] !== 0xd8) {
        throw new Error("A foto de referência precisa ser JPEG");
    }

    await prisma.$executeRaw`
        INSERT INTO gov_mock.citizen (cpf, full_name, birth_date, situation, face_photo)
        VALUES (${cpf}, ${name}, ${birth}::date, ${situation}, ${photo})
        ON CONFLICT (cpf) DO UPDATE SET
            full_name = EXCLUDED.full_name,
            birth_date = EXCLUDED.birth_date,
            situation = EXCLUDED.situation,
            face_photo = EXCLUDED.face_photo
    `;

    console.log(`Cidadão ${cpf.slice(0, 3)}.***.***-${cpf.slice(9)} (${situation}) cadastrado na base simulada`);
}

main()
    .catch((error) => {
        console.error(error instanceof Error ? error.message : error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
