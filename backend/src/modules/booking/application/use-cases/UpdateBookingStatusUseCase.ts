import { ForbiddenError } from "../../../../shared/errors/ForbiddenError.js";
import type { EventBus } from "../../../../shared/domain/events/EventBus.js";
import type { IdentityGate } from "../../../identity/application/IdentityGate.js";
import type { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import type { Booking, BookingStatus } from "../../domain/entities/Booking.js";
import { BookingNotFoundError, InvalidBookingStatusChangeError } from "../../domain/errors/BookingErrors.js";
import type { BookingRepository } from "../../domain/repositories/BookingRepository.js";

export type BookingAction = "approve" | "reject" | "cancel";

const NEXT_STATUS: Record<BookingAction, BookingStatus> = {
    approve: "APPROVED",
    reject: "REJECTED",
    cancel: "CANCELLED",
};

export class UpdateBookingStatusUseCase {
    constructor(
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly bookingRepository: BookingRepository,
        private readonly eventBus: EventBus,
        private readonly identityGate: IdentityGate,
    ) {}

    async execute(request: { bookingId: string; userId: string; action: BookingAction }): Promise<Booking> {
        const booking = await this.bookingRepository.findById(request.bookingId);
        if (!booking) {
            throw new BookingNotFoundError();
        }

        if (request.action === "cancel") {
            const tattooArtist = await this.tattooArtistRepository.findByUserId(request.userId);
            if (!tattooArtist || tattooArtist.id !== booking.tattooArtistId) {
                throw new ForbiddenError("Só o tatuador que fez o agendamento pode cancelá-lo");
            }
            if (booking.status !== "PENDING" && booking.status !== "APPROVED") {
                throw new InvalidBookingStatusChangeError("Este agendamento já foi recusado ou cancelado");
            }
        } else {
            const studio = await this.tattooStudioRepository.findByUserId(request.userId);
            if (!studio || studio.id !== booking.tattooStudioId) {
                throw new ForbiddenError("Só o estúdio do agendamento pode aprová-lo ou recusá-lo");
            }
            await this.identityGate.assertVerified(request.userId);
            if (booking.status !== "PENDING") {
                throw new InvalidBookingStatusChangeError("Só agendamentos pendentes podem ser aprovados ou recusados");
            }
        }

        const updated = await this.bookingRepository.updateStatus(booking.id, NEXT_STATUS[request.action]);
        await this.eventBus.publish("booking.status-changed", { booking: updated, action: request.action });

        return updated;
    }
}
