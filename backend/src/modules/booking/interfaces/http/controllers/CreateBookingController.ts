import type { Request, Response } from "express";
import { CreateBookingUseCase } from "../../../application/use-cases/CreateBookingUseCase.js";
import { errorBody } from "../../../../../shared/http/errorBody.js";
import { bookingErrorStatus } from "../bookingErrorStatus.js";

export class CreateBookingController {
    constructor(private readonly createBookingUseCase: CreateBookingUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const booking = await this.createBookingUseCase.execute({ userId: request.userId!, data: request.body });
            return response.status(201).json(booking);
        } catch (error) {
            const status = bookingErrorStatus(error);
            if (status) return response.status(status).json(errorBody(error));
            throw error;
        }
    };
}
