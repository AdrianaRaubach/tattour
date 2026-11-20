import type { Request, Response } from "express";
import { UpdateBookingStatusUseCase, type BookingAction } from "../../../application/use-cases/UpdateBookingStatusUseCase.js";
import { errorBody } from "../../../../../shared/http/errorBody.js";
import { bookingErrorStatus } from "../bookingErrorStatus.js";

const ACTIONS: BookingAction[] = ["approve", "reject", "cancel", "no-show"];

export class UpdateBookingStatusController {
    constructor(private readonly updateBookingStatusUseCase: UpdateBookingStatusUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        const action = request.params.action as BookingAction;
        if (!ACTIONS.includes(action)) {
            return response.status(404).json({ message: "Ação inválida" });
        }

        try {
            const booking = await this.updateBookingStatusUseCase.execute({
                bookingId: request.params.id,
                userId: request.userId!,
                action,
            });
            return response.status(200).json(booking);
        } catch (error) {
            const status = bookingErrorStatus(error);
            if (status) return response.status(status).json(errorBody(error));
            throw error;
        }
    };
}
