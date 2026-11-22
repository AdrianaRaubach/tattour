import type { Request, Response } from "express";
import { ListChatsUseCase } from "../../../application/use-cases/ListChatsUseCase.js";

export class ListChatsController {
    constructor(private readonly useCase: ListChatsUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        const chats = await this.useCase.execute(request.userId!);
        return response.status(200).json(chats);
    };
}
