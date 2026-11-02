import type { Booking } from "../domain/entities/Booking.js";
import { lastBookingDate } from "../domain/services/bookingPeriod.js";
import { cancellationPenaltyOf, type Penalty } from "../domain/services/cancellationPolicy.js";

export type BookingView = Booking & { cancellationPreview: Penalty | null };

export function toBookingView(booking: Booking, today: string): BookingView {
    const cancellable = booking.status === "APPROVED" && lastBookingDate(booking) >= today;
    return { ...booking, cancellationPreview: cancellable ? cancellationPenaltyOf(booking, today) : null };
}
