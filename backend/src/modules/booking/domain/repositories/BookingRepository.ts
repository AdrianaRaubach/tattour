import type { Booking, BookingCancellation, BookingStatus, NewBooking } from "../entities/Booking.js";

export interface BookingRepository {
    create(booking: NewBooking): Promise<Booking>;
    findById(id: string): Promise<Booking | null>;
    findByIds(ids: string[]): Promise<Booking[]>;
    findFinishedApprovedMissingReviewRequests(today: string): Promise<Booking[]>;
    findByTattooArtistId(tattooArtistId: string): Promise<Booking[]>;
    findByTattooStudioId(tattooStudioId: string): Promise<Booking[]>;
    updateStatus(id: string, status: BookingStatus): Promise<Booking>;
    cancel(id: string, cancellation: BookingCancellation): Promise<Booking>;
    countActiveByDate(tattooStudioIds: string[], from: string, to: string): Promise<Map<string, Map<string, number>>>;
    findActiveDatesOfTattooArtist(tattooArtistId: string, dates: string[]): Promise<string[]>;
}
