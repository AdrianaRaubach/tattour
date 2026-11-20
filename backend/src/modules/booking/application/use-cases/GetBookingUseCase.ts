import { todayInBrazil } from "../../../../shared/domain/dates.js";
import type { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import { toBookingView, type BookingView } from "../bookingView.js";
import type { BookingReview, ProfileRole } from "../../domain/entities/BookingReview.js";
import { BookingNotFoundError } from "../../domain/errors/BookingErrors.js";
import type { BookingRepository } from "../../domain/repositories/BookingRepository.js";
import type { BookingReviewRepository } from "../../domain/repositories/BookingReviewRepository.js";
import { isBookingFinished } from "../../domain/services/bookingPeriod.js";
import { counterpartName, resolveParticipantRole } from "../bookingAccess.js";

export type BookingDetails = BookingView & {
    viewerRole: ProfileRole;
    counterpartName: string;
    myReview: BookingReview | null;
    counterpartReview: BookingReview | null;
    canReview: boolean;
    canDownloadContract: boolean;
};

export class GetBookingUseCase {
    constructor(
        private readonly bookingRepository: BookingRepository,
        private readonly bookingReviewRepository: BookingReviewRepository,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooStudioRepository: TattooStudioRepository,
    ) {}

    async execute(request: { bookingId: string; userId: string }): Promise<BookingDetails> {
        const booking = await this.bookingRepository.findById(request.bookingId);
        if (!booking) {
            throw new BookingNotFoundError();
        }

        const viewerRole = await resolveParticipantRole(
            request.userId,
            booking,
            this.tattooArtistRepository,
            this.tattooStudioRepository,
        );

        const reviews = await this.bookingReviewRepository.findByBookingIds([booking.id]);
        const myReview = reviews.find((review) => review.authorRole === viewerRole) ?? null;
        const counterpartReview = reviews.find((review) => review.authorRole !== viewerRole) ?? null;

        const today = todayInBrazil();
        return {
            ...toBookingView(booking, today),
            viewerRole,
            counterpartName: counterpartName(booking, viewerRole),
            myReview,
            counterpartReview: myReview ? counterpartReview : null,
            canReview: isBookingFinished(booking, today) && !myReview,
            canDownloadContract: booking.status === "APPROVED",
        };
    }
}
