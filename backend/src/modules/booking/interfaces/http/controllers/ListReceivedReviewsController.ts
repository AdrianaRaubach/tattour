import type { Request, Response } from "express";
import { ListReceivedReviewsUseCase } from "../../../application/use-cases/ListReceivedReviewsUseCase.js";
import type { ReviewTarget } from "../../../domain/entities/BookingReview.js";
import { TattooArtistNotFoundError } from "../../../../tattoo-artist/domain/errors/TattooArtistNotFoundError.js";
import { TattooStudioNotFoundError } from "../../../../tattoo-studio/domain/errors/TattooStudioNotFoundError.js";

export class ListReceivedReviewsController {
    constructor(private readonly listReceivedReviewsUseCase: ListReceivedReviewsUseCase) {}

    public handleFor = (kind: ReviewTarget["kind"]) => async (request: Request, response: Response): Promise<Response> => {
        try {
            const reviews = await this.listReceivedReviewsUseCase.execute({
                target: { kind, id: request.params.id },
                page: Number(request.query.page ?? 1),
            });
            return response.status(200).json(reviews);
        } catch (error) {
            if (error instanceof TattooArtistNotFoundError || error instanceof TattooStudioNotFoundError) {
                return response.status(404).json({ message: error.message });
            }
            throw error;
        }
    };
}
