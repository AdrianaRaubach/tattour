import { addDays, eachDate, todayInBrazil } from "../../../../shared/domain/dates.js";
import type { BookingRepository } from "../../../booking/domain/repositories/BookingRepository.js";
import { computeAvailability } from "../../../booking/domain/services/availability.js";
import type { TattooStudio } from "../../domain/entities/TattooStudio.js";
import type { TattooStudioRepository } from "../../domain/repositories/TattooStudioRepository.js";
import type { StudioEnvironmentRepository } from "../../domain/repositories/StudioEnvironmentRepository.js";
import type { FavoriteStudioRepository } from "../../../favorite/domain/repositories/FavoriteStudioRepository.js";
import type { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { BookingReviewRepository } from "../../../booking/domain/repositories/BookingReviewRepository.js";
import type { ReviewSummary } from "../../../booking/domain/entities/BookingReview.js";

const DEFAULT_PERIOD_DAYS = 30;
const MAX_PERIOD_DAYS = 92;

export type SearchTattooStudiosFilters = {
    ids?: string[];
    city?: string;
    state?: string;
    startDate?: string;
    endDate?: string;
    percentageMin?: number;
    percentageMax?: number;
    dailyRateMin?: number;
    dailyRateMax?: number;
    structure?: string[];
    amenities?: string[];
    accessibility?: string[];
};

export type StudioSearchResult = {
    id: string;
    tattooStudioName: string;
    description: string;
    capacity: number;
    latitude: number | null;
    longitude: number | null;
    address: { city: string; state: string; neighborhood: string; street: string; number: string };
    minDailyRate: number | null;
    minPercentageValue: number | null;
    coverPhotoUrl: string | null;
    favorited: boolean;
    rating: ReviewSummary;
};

function minOf(values: (number | null)[]): number | null {
    const present = values.filter((value): value is number => value != null);
    return present.length > 0 ? Math.min(...present) : null;
}

function toSearchResult(studio: TattooStudio, coverPhotoUrl: string | null, favorited: boolean, rating: ReviewSummary): StudioSearchResult {
    const { address } = studio;
    return {
        id: studio.id,
        tattooStudioName: studio.tattooStudioName,
        description: studio.description,
        capacity: studio.capacity,
        latitude: address.latitude,
        longitude: address.longitude,
        address: {
            city: address.city,
            state: address.state,
            neighborhood: address.neighborhood,
            street: address.street,
            number: address.number,
        },
        minDailyRate: minOf(studio.openingHours.map((hour) => hour.dailyRate)),
        minPercentageValue: minOf(studio.openingHours.map((hour) => hour.percentageValue)),
        coverPhotoUrl,
        favorited,
        rating,
    };
}

export class SearchTattooStudiosUseCase {
    constructor(
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly bookingRepository: BookingRepository,
        private readonly studioEnvironmentRepository: StudioEnvironmentRepository,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly favoriteStudioRepository: FavoriteStudioRepository,
        private readonly bookingReviewRepository: BookingReviewRepository,
    ) {}

    async execute(filters: SearchTattooStudiosFilters, userId?: string): Promise<StudioSearchResult[]> {
        const { startDate, endDate, structure = [], amenities = [], accessibility = [], ...rest } = filters;

        let studios = await this.tattooStudioRepository.search({
            ...rest,
            information: [
                ...structure.map((description) => ({ kind: "STANDARD_FACILITIES" as const, description })),
                ...amenities.map((description) => ({ kind: "AMENITIES" as const, description })),
                ...accessibility.map((description) => ({ kind: "ACCESSIBILITY" as const, description })),
            ],
        });

        if (startDate || endDate) {
            const today = todayInBrazil();
            const from = startDate && startDate > today ? startDate : today;
            const lastAllowed = addDays(from, MAX_PERIOD_DAYS - 1);
            const requestedTo = endDate ?? addDays(from, DEFAULT_PERIOD_DAYS - 1);
            const to = requestedTo < lastAllowed ? requestedTo : lastAllowed;
            if (to < from) return [];

            const dates = eachDate(from, to);
            const occupied = await this.bookingRepository.countActiveByDate(studios.map((studio) => studio.id), from, to);
            studios = studios.filter((studio) =>
                computeAvailability(studio, dates, occupied.get(studio.id)).some((day) => day.remaining > 0)
            );
        }

        const studioIds = studios.map((studio) => studio.id);
        const [covers, ratings, favoriteIds] = await Promise.all([
            this.studioEnvironmentRepository.findCoverPhotoUrls(studioIds),
            this.bookingReviewRepository.summarizeReceivedByTattooStudios(studioIds),
            this.favoriteStudioIdsOf(userId),
        ]);
        const favorites = new Set(favoriteIds);
        return studios.map((studio) => toSearchResult(
            studio,
            covers.get(studio.id) ?? null,
            favorites.has(studio.id),
            ratings.get(studio.id) ?? { average: null, total: 0 },
        ));
    }

    private async favoriteStudioIdsOf(userId?: string): Promise<string[]> {
        if (!userId) return [];
        const tattooArtist = await this.tattooArtistRepository.findByUserId(userId);
        if (!tattooArtist || tattooArtist.deletedAt) return [];
        return this.favoriteStudioRepository.findStudioIds(tattooArtist.id);
    }
}
