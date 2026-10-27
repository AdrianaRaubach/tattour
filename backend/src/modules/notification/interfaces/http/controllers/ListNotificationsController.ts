import type { Request, Response } from "express";
import { ListNotificationsUseCase } from "../../../application/use-cases/ListNotificationsUseCase.js";

export class ListNotificationsController {
    constructor(private readonly useCase: ListNotificationsUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        const notifications = await this.useCase.execute(request.userId!);
        return response.status(200).json(notifications);
    };
}
