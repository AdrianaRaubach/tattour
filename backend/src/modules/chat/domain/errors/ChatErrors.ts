import type { ChatClosedReason } from "../entities/ChatMessage.js";

export type ChatErrorCode = "CHAT_CLOSED" | "INVALID_MESSAGE" | "TOO_MANY_MESSAGES";

export class ChatError extends Error {
    constructor(public readonly code: ChatErrorCode, message: string) {
        super(message);
    }
}

const CLOSED_MESSAGES: Record<ChatClosedReason, string> = {
    FINISHED: "A conversa foi encerrada porque o agendamento terminou",
    REJECTED: "A conversa foi encerrada porque o pedido foi recusado",
    CANCELLED: "A conversa foi encerrada porque o agendamento foi cancelado",
    NO_SHOW: "A conversa foi encerrada porque o agendamento foi encerrado",
};

export class ChatClosedError extends ChatError {
    constructor(reason: ChatClosedReason) {
        super("CHAT_CLOSED", CLOSED_MESSAGES[reason]);
    }
}

export class InvalidChatMessageError extends ChatError {
    constructor(message: string) {
        super("INVALID_MESSAGE", message);
    }
}

export class TooManyChatMessagesError extends ChatError {
    constructor() {
        super("TOO_MANY_MESSAGES", "Você está enviando mensagens rápido demais. Aguarde alguns segundos");
    }
}
