import { z } from "zod";
import { ForbiddenError } from "../../../../shared/errors/ForbiddenError.js";
import { formatDateBR, isValidDate, todayInBrazil } from "../../../../shared/domain/dates.js";
import type { EventBus } from "../../../../shared/domain/events/EventBus.js";
import type { IdentityGate } from "../../../identity/application/IdentityGate.js";
import type { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import { TattooStudioNotFoundError } from "../../../tattoo-studio/domain/errors/TattooStudioNotFoundError.js";
import type { Booking } from "../../domain/entities/Booking.js";
import { DateUnavailableError, InvalidBookingError } from "../../domain/errors/BookingErrors.js";
import type { BookingRepository } from "../../domain/repositories/BookingRepository.js";
import { computeAvailability } from "../../domain/services/availability.js";

const schema = z.object({
    tattooStudioId: z.string().uuid("Estúdio inválido"),
    chargeType: z.enum(["DAILY_RATE", "PERCENTAGE"], { message: "Escolha entre diária ou porcentagem" }),
    dates: z.array(z.string().refine(isValidDate, "Data inválida"))
        .min(1, "Selecione pelo menos um dia")
        .max(60, "É possível agendar no máximo 60 dias de uma vez"),
});

const listDates = (dates: string[]) => dates.map(formatDateBR).join(", ");

export type CreateBookingRequest = {
    userId: string;
    data: unknown;
};

export class CreateBookingUseCase {
    constructor(
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly bookingRepository: BookingRepository,
        private readonly eventBus: EventBus,
        private readonly identityGate: IdentityGate,
    ) {}

    async execute(request: CreateBookingRequest): Promise<Booking> {
        const tattooArtist = await this.tattooArtistRepository.findByUserId(request.userId);
        if (!tattooArtist || tattooArtist.deletedAt) {
            throw new ForbiddenError("Apenas tatuadores podem fazer agendamentos");
        }
        await this.identityGate.assertVerified(request.userId);

        const result = schema.safeParse(request.data);
        if (!result.success) {
            throw new InvalidBookingError(result.error.issues[0].message);
        }
        const { tattooStudioId, chargeType } = result.data;
        const dates = [...new Set(result.data.dates)].sort();

        if (dates[0] < todayInBrazil()) {
            throw new InvalidBookingError("Não é possível agendar datas que já passaram");
        }

        const studio = await this.tattooStudioRepository.findById(tattooStudioId);
        if (!studio) {
            throw new TattooStudioNotFoundError();
        }

        const occupied = await this.bookingRepository.countActiveByDate([studio.id], dates[0], dates[dates.length - 1]);
        const availability = computeAvailability(studio, dates, occupied.get(studio.id));

        const closed = availability.filter((day) => !day.open).map((day) => day.date);
        if (closed.length > 0) {
            throw new InvalidBookingError(`O estúdio não abre em: ${listDates(closed)}`);
        }

        const withoutPrice = availability
            .filter((day) => (chargeType === "DAILY_RATE" ? day.dailyRate : day.percentageValue) == null)
            .map((day) => day.date);
        if (withoutPrice.length > 0) {
            const kind = chargeType === "DAILY_RATE" ? "diária" : "porcentagem";
            throw new InvalidBookingError(`O estúdio não cobra ${kind} em: ${listDates(withoutPrice)}`);
        }

        const full = availability.filter((day) => day.remaining === 0).map((day) => day.date);
        if (full.length > 0) {
            throw new DateUnavailableError(`Não há mais lugar no estúdio em: ${listDates(full)}`);
        }

        const busy = await this.bookingRepository.findActiveDatesOfTattooArtist(tattooArtist.id, dates);
        if (busy.length > 0) {
            throw new DateUnavailableError(`Você já tem agendamento em: ${listDates(busy)}`);
        }

        const days = availability.map((day) => ({
            date: day.date,
            dailyRate: day.dailyRate,
            percentageValue: day.percentageValue,
        }));
        const totalAmount = chargeType === "DAILY_RATE"
            ? Math.round(days.reduce((sum, day) => sum + (day.dailyRate ?? 0), 0) * 100) / 100
            : null;

        const booking = await this.bookingRepository.create({
            tattooArtistId: tattooArtist.id,
            tattooStudioId: studio.id,
            chargeType,
            totalAmount,
            days,
        });
        await this.eventBus.publish("booking.requested", { booking });

        return booking;
    }
}
