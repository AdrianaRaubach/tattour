import type { Request, Response } from "express";
import { MarkAllNotificationsAsReadUseCase } from "../../../application/use-cases/MarkAllNotificationsAsReadUseCase.js";

export class MarkAllNotificationsAsReadController {
    constructor(private readonly useCase: MarkAllNotificationsAsReadUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        await this.useCase.execute(request.userId!);
        return response.status(204).send();
    };
}
