import type { Request, Response } from "express";
import { MarkNotificationAsReadUseCase } from "../../../application/use-cases/MarkNotificationAsReadUseCase.js";
import { notificationErrorStatus } from "../notificationErrorStatus.js";

export class MarkNotificationAsReadController {
    constructor(private readonly useCase: MarkNotificationAsReadUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            await this.useCase.execute({ notificationId: request.params.id, userId: request.userId! });
            return response.status(204).send();
        } catch (error) {
            const status = notificationErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
