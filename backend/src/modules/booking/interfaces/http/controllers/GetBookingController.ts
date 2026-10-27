import type { Request, Response } from "express";
import { GetBookingUseCase } from "../../../application/use-cases/GetBookingUseCase.js";
import { bookingErrorStatus } from "../bookingErrorStatus.js";

export class GetBookingController {
    constructor(private readonly useCase: GetBookingUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const booking = await this.useCase.execute({ bookingId: request.params.id, userId: request.userId! });
            return response.status(200).json(booking);
        } catch (error) {
            const status = bookingErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
