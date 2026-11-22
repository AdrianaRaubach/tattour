import { z } from "zod";
import { CHAT_DEFAULT_PAGE_SIZE, CHAT_MAX_MESSAGE_LENGTH, CHAT_MAX_PAGE_SIZE } from "../domain/chatLimits.js";
import { InvalidChatMessageError } from "../domain/errors/ChatErrors.js";

const messageSchema = z
    .string({ message: "A mensagem deve ser um texto" })
    .transform((value) => value.replace(/\r\n/g, "\n").trim())
    .pipe(
        z
            .string()
            .min(1, "Escreva uma mensagem")
            .max(CHAT_MAX_MESSAGE_LENGTH, `A mensagem pode ter no máximo ${CHAT_MAX_MESSAGE_LENGTH} caracteres`),
    );

const cursorSchema = z.string().uuid("Cursor inválido");

export function parseChatMessageBody(input: unknown): string {
    const result = messageSchema.safeParse(input);
    if (!result.success) {
        throw new InvalidChatMessageError(result.error.issues[0].message);
    }
    return result.data;
}

export function parseChatCursor(input: unknown): string | undefined {
    if (input === undefined || input === "") return undefined;

    const result = cursorSchema.safeParse(input);
    if (!result.success) {
        throw new InvalidChatMessageError(result.error.issues[0].message);
    }
    return result.data;
}

export function parseChatLimit(input: unknown): number {
    if (input === undefined || input === "") return CHAT_DEFAULT_PAGE_SIZE;

    const value = Number(input);
    if (!Number.isInteger(value) || value < 1) {
        throw new InvalidChatMessageError("Quantidade inválida");
    }
    return Math.min(value, CHAT_MAX_PAGE_SIZE);
}
