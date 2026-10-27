import type { Request, Response } from "express";
import { CreateBookingReviewUseCase } from "../../../application/use-cases/CreateBookingReviewUseCase.js";
import { bookingErrorStatus } from "../bookingErrorStatus.js";

export class CreateBookingReviewController {
    constructor(private readonly useCase: CreateBookingReviewUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const review = await this.useCase.execute({
                bookingId: request.params.id,
                userId: request.userId!,
                data: request.body,
            });
            return response.status(201).json(review);
        } catch (error) {
            const status = bookingErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
