import type { Request, Response } from "express";
import { GetStudioAvailabilityUseCase } from "../../../application/use-cases/GetStudioAvailabilityUseCase.js";
import { bookingErrorStatus } from "../bookingErrorStatus.js";

export class GetStudioAvailabilityController {
    constructor(private readonly getStudioAvailabilityUseCase: GetStudioAvailabilityUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        const { from, to } = request.query;
        try {
            const availability = await this.getStudioAvailabilityUseCase.execute({
                tattooStudioId: request.params.id,
                from: typeof from === "string" ? from : undefined,
                to: typeof to === "string" ? to : undefined,
            });
            return response.status(200).json(availability);
        } catch (error) {
            const status = bookingErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
