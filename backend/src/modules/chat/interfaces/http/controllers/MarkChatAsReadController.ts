import type { Request, Response } from "express";
import { MarkChatAsReadUseCase } from "../../../application/use-cases/MarkChatAsReadUseCase.js";
import { chatErrorResponse } from "../chatErrorResponse.js";

export class MarkChatAsReadController {
    constructor(private readonly useCase: MarkChatAsReadUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            await this.useCase.execute({ bookingId: request.params.id, userId: request.userId! });
            return response.status(204).send();
        } catch (error) {
            const handled = chatErrorResponse(error, response);
            if (handled) return handled;
            throw error;
        }
    };
}
