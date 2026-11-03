import type { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import { TattooArtistNotFoundError } from "../../../tattoo-artist/domain/errors/TattooArtistNotFoundError.js";
import type { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import { TattooStudioNotFoundError } from "../../../tattoo-studio/domain/errors/TattooStudioNotFoundError.js";
import type { ReceivedReview, ReviewTarget } from "../../domain/entities/BookingReview.js";
import type { BookingReviewRepository } from "../../domain/repositories/BookingReviewRepository.js";

export const REVIEWS_PAGE_SIZE = 5;

export type ReviewPage = {
    average: number | null;
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    items: ReceivedReview[];
};

export class ListReceivedReviewsUseCase {
    constructor(
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly bookingReviewRepository: BookingReviewRepository,
    ) {}

    async execute(request: { target: ReviewTarget; page: number }): Promise<ReviewPage> {
        await this.assertTargetExists(request.target);

        const summary = await this.bookingReviewRepository.summarizeReceived(request.target);
        const totalPages = Math.max(1, Math.ceil(summary.total / REVIEWS_PAGE_SIZE));
        const page = Math.min(Math.max(1, Math.floor(request.page) || 1), totalPages);
        const items = await this.bookingReviewRepository.findReceived(
            request.target,
            (page - 1) * REVIEWS_PAGE_SIZE,
            REVIEWS_PAGE_SIZE,
        );

        return { ...summary, page, pageSize: REVIEWS_PAGE_SIZE, totalPages, items };
    }

    private async assertTargetExists(target: ReviewTarget): Promise<void> {
        if (target.kind === "tattoo-artist") {
            if (!(await this.tattooArtistRepository.findById(target.id))) throw new TattooArtistNotFoundError();
            return;
        }
        if (!(await this.tattooStudioRepository.findById(target.id))) throw new TattooStudioNotFoundError();
    }
}
