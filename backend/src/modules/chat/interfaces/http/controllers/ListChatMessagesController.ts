import type { Request, Response } from "express";
import { ListChatMessagesUseCase } from "../../../application/use-cases/ListChatMessagesUseCase.js";
import { chatErrorResponse } from "../chatErrorResponse.js";

export class ListChatMessagesController {
    constructor(private readonly useCase: ListChatMessagesUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const result = await this.useCase.execute({
                bookingId: request.params.id,
                userId: request.userId!,
                before: request.query.before,
                limit: request.query.limit,
            });
            return response.status(200).json(result);
        } catch (error) {
            const handled = chatErrorResponse(error, response);
            if (handled) return handled;
            throw error;
        }
    };
}
