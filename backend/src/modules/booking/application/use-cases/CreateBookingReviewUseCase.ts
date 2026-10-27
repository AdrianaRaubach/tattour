import { z } from "zod";
import { todayInBrazil } from "../../../../shared/domain/dates.js";
import type { NotificationRepository } from "../../../notification/domain/repositories/NotificationRepository.js";
import type { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import type { BookingReview } from "../../domain/entities/BookingReview.js";
import {
    BookingNotFoundError,
    InvalidReviewError,
    ReviewAlreadySubmittedError,
    ReviewNotAvailableError,
} from "../../domain/errors/BookingErrors.js";
import type { BookingRepository } from "../../domain/repositories/BookingRepository.js";
import type { BookingReviewRepository } from "../../domain/repositories/BookingReviewRepository.js";
import { isBookingFinished } from "../../domain/services/bookingPeriod.js";
import { resolveParticipantRole } from "../bookingAccess.js";

const schema = z.object({
    rating: z.number({ message: "Escolha de 1 a 5 estrelas" })
        .int("Escolha de 1 a 5 estrelas")
        .min(1, "Escolha de 1 a 5 estrelas")
        .max(5, "Escolha de 1 a 5 estrelas"),
    comment: z.string({ message: "O comentário deve ser um texto" })
        .trim()
        .max(1000, "O comentário pode ter no máximo 1000 caracteres")
        .default(""),
});

export class CreateBookingReviewUseCase {
    constructor(
        private readonly bookingRepository: BookingRepository,
        private readonly bookingReviewRepository: BookingReviewRepository,
        private readonly notificationRepository: NotificationRepository,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooStudioRepository: TattooStudioRepository,
    ) {}

    async execute(request: { bookingId: string; userId: string; data: unknown }): Promise<BookingReview> {
        const booking = await this.bookingRepository.findById(request.bookingId);
        if (!booking) {
            throw new BookingNotFoundError();
        }

        const authorRole = await resolveParticipantRole(
            request.userId,
            booking,
            this.tattooArtistRepository,
            this.tattooStudioRepository,
        );

        if (!isBookingFinished(booking, todayInBrazil())) {
            throw new ReviewNotAvailableError("A avaliação só fica disponível depois do término do agendamento");
        }

        const result = schema.safeParse(request.data ?? {});
        if (!result.success) {
            throw new InvalidReviewError(result.error.issues[0].message);
        }

        const existing = await this.bookingReviewRepository.findByBookingIds([booking.id]);
        if (existing.some((review) => review.authorRole === authorRole)) {
            throw new ReviewAlreadySubmittedError();
        }

        const review = await this.bookingReviewRepository.create({
            bookingId: booking.id,
            authorRole,
            rating: result.data.rating,
            comment: result.data.comment,
        });

        await this.notificationRepository.markBookingAsRead(request.userId, booking.id, "REVIEW_REQUESTED");

        return review;
    }
}
