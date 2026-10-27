import type { Request, Response } from "express";
import { GetBookingContractUseCase } from "../../../application/use-cases/GetBookingContractUseCase.js";
import { bookingErrorStatus } from "../bookingErrorStatus.js";

export class GetBookingContractController {
    constructor(private readonly useCase: GetBookingContractUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const contract = await this.useCase.execute({ bookingId: request.params.id, userId: request.userId! });
            return response
                .status(200)
                .set({
                    "Content-Type": "application/pdf",
                    "Content-Disposition": `attachment; filename="${contract.fileName}"`,
                    "Content-Length": String(contract.content.length),
                    "Cache-Control": "private, no-store",
                })
                .send(contract.content);
        } catch (error) {
            const status = bookingErrorStatus(error);
            if (status) return response.status(status).json({ message: (error as Error).message });
            throw error;
        }
    };
}
