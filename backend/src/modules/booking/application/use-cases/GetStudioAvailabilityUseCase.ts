import { addDays, eachDate, isValidDate, todayInBrazil } from "../../../../shared/domain/dates.js";
import type { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import { TattooStudioNotFoundError } from "../../../tattoo-studio/domain/errors/TattooStudioNotFoundError.js";
import { InvalidBookingError } from "../../domain/errors/BookingErrors.js";
import type { BookingRepository } from "../../domain/repositories/BookingRepository.js";
import { computeAvailability, type DayAvailability } from "../../domain/services/availability.js";

const DEFAULT_DAYS = 60;
const MAX_DAYS = 92;

export class GetStudioAvailabilityUseCase {
    constructor(
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly bookingRepository: BookingRepository,
    ) {}

    async execute(request: { tattooStudioId: string; from?: string; to?: string }): Promise<DayAvailability[]> {
        if ((request.from && !isValidDate(request.from)) || (request.to && !isValidDate(request.to))) {
            throw new InvalidBookingError("Informe as datas no formato AAAA-MM-DD");
        }

        const studio = await this.tattooStudioRepository.findById(request.tattooStudioId);
        if (!studio) {
            throw new TattooStudioNotFoundError();
        }

        const today = todayInBrazil();
        const from = request.from && request.from > today ? request.from : today;
        const requestedTo = request.to ?? addDays(from, DEFAULT_DAYS - 1);
        const to = requestedTo < addDays(from, MAX_DAYS - 1) ? requestedTo : addDays(from, MAX_DAYS - 1);
        if (to < from) return [];

        const occupied = await this.bookingRepository.countActiveByDate([studio.id], from, to);
        return computeAvailability(studio, eachDate(from, to), occupied.get(studio.id));
    }
}
