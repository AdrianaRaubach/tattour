import type { Request, Response } from "express";
import { SendChatMessageUseCase } from "../../../application/use-cases/SendChatMessageUseCase.js";
import { chatErrorResponse } from "../chatErrorResponse.js";

export class SendChatMessageController {
    constructor(private readonly useCase: SendChatMessageUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const message = await this.useCase.execute({
                bookingId: request.params.id,
                userId: request.userId!,
                body: request.body?.body,
            });
            return response.status(201).json(message);
        } catch (error) {
            const handled = chatErrorResponse(error, response);
            if (handled) return handled;
            throw error;
        }
    };
}
