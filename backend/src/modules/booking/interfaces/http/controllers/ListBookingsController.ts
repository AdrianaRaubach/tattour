import type { Request, Response } from "express";
import { ListBookingsUseCase, type BookingProfile } from "../../../application/use-cases/ListBookingsUseCase.js";
import { bookingErrorStatus } from "../bookingErrorStatus.js";

export class ListBookingsController {
    constructor(private readonly listBookingsUseCase: ListBookingsUseCase) {}

    public handleFor = (profile: BookingProfile) => async (request: Request, response: Response): Promise<Response> => {
        try {
            const bookings = await this.listBookingsUseCase.execute(request.userId!, profile);
            return response.status(200).json(bookings);
        } catch (error) {
            const status = bookingErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
