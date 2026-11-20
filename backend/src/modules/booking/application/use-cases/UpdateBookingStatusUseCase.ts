import { ForbiddenError } from "../../../../shared/errors/ForbiddenError.js";
import { todayInBrazil } from "../../../../shared/domain/dates.js";
import type { EventBus } from "../../../../shared/domain/events/EventBus.js";
import type { IdentityGate } from "../../../identity/application/IdentityGate.js";
import type { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import type { Booking } from "../../domain/entities/Booking.js";
import { BookingNotFoundError, InvalidBookingStatusChangeError } from "../../domain/errors/BookingErrors.js";
import type { BookingRepository } from "../../domain/repositories/BookingRepository.js";
import { lastBookingDate } from "../../domain/services/bookingPeriod.js";
import { cancellationPenaltyOf, noShowPenaltyOf } from "../../domain/services/cancellationPolicy.js";
import { resolveParticipantRole } from "../bookingAccess.js";
import { toBookingView, type BookingView } from "../bookingView.js";

export type BookingAction = "approve" | "reject" | "cancel" | "no-show";

const firstBookingDate = (booking: Booking) => booking.days.map((day) => day.date).sort()[0];

export class UpdateBookingStatusUseCase {
    constructor(
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly bookingRepository: BookingRepository,
        private readonly eventBus: EventBus,
        private readonly identityGate: IdentityGate,
    ) {}

    async execute(request: { bookingId: string; userId: string; action: BookingAction }): Promise<BookingView> {
        const booking = await this.bookingRepository.findById(request.bookingId);
        if (!booking) {
            throw new BookingNotFoundError();
        }

        const updated = request.action === "cancel"
            ? await this.cancel(booking, request.userId)
            : request.action === "no-show"
                ? await this.registerNoShow(booking, request.userId)
                : await this.decide(booking, request.userId, request.action);

        await this.eventBus.publish("booking.status-changed", { booking: updated, action: request.action });
        return toBookingView(updated, todayInBrazil());
    }

    private async decide(booking: Booking, userId: string, action: "approve" | "reject"): Promise<Booking> {
        await this.assertStudioOf(booking, userId, "Só o estúdio do agendamento pode aprová-lo ou recusá-lo");
        await this.identityGate.assertVerified(userId);
        if (booking.status !== "PENDING") {
            throw new InvalidBookingStatusChangeError("Só agendamentos pendentes podem ser aprovados ou recusados");
        }
        return this.bookingRepository.updateStatus(booking.id, action === "approve" ? "APPROVED" : "REJECTED");
    }

    private async cancel(booking: Booking, userId: string): Promise<Booking> {
        const role = await resolveParticipantRole(userId, booking, this.tattooArtistRepository, this.tattooStudioRepository);
        const today = todayInBrazil();

        if (role === "TATTOO_STUDIO" && booking.status === "PENDING") {
            throw new InvalidBookingStatusChangeError("Para não aceitar um pedido pendente, use a opção recusar");
        }
        if (booking.status !== "PENDING" && booking.status !== "APPROVED") {
            throw new InvalidBookingStatusChangeError("Este agendamento já foi encerrado");
        }
        if (lastBookingDate(booking) < today) {
            throw new InvalidBookingStatusChangeError("Não é possível cancelar um agendamento que já terminou");
        }

        const penalty = booking.status === "APPROVED"
            ? cancellationPenaltyOf(booking, today)
            : { percentage: 0, amount: null };

        return this.bookingRepository.cancel(booking.id, {
            status: "CANCELLED",
            cancelledBy: role,
            penaltyPercentage: penalty.percentage,
            penaltyAmount: penalty.percentage > 0 ? penalty.amount : null,
        });
    }

    private async registerNoShow(booking: Booking, userId: string): Promise<Booking> {
        await this.assertStudioOf(booking, userId, "Só o estúdio do agendamento pode registrar o não comparecimento");
        if (booking.status !== "APPROVED") {
            throw new InvalidBookingStatusChangeError("Só agendamentos aprovados podem ter não comparecimento registrado");
        }
        const today = todayInBrazil();
        if (today < firstBookingDate(booking)) {
            throw new InvalidBookingStatusChangeError("O não comparecimento só pode ser registrado a partir do primeiro dia do agendamento");
        }
        if (lastBookingDate(booking) < today) {
            throw new InvalidBookingStatusChangeError("Não é possível registrar não comparecimento em um agendamento concluído");
        }

        const penalty = noShowPenaltyOf(booking);
        return this.bookingRepository.cancel(booking.id, {
            status: "NO_SHOW",
            cancelledBy: "TATTOO_STUDIO",
            penaltyPercentage: penalty.percentage,
            penaltyAmount: penalty.amount,
        });
    }

    private async assertStudioOf(booking: Booking, userId: string, message: string): Promise<void> {
        const studio = await this.tattooStudioRepository.findByUserId(userId);
        if (!studio || studio.deletedAt || studio.id !== booking.tattooStudioId) {
            throw new ForbiddenError(message);
        }
    }
}
