import type { Booking } from "../entities/Booking.js";

export function lastBookingDate(booking: Booking): string {
    return booking.days.map((day) => day.date).sort().at(-1) ?? "";
}

export function isBookingFinished(booking: Booking, today: string): boolean {
    return booking.status === "APPROVED" && lastBookingDate(booking) < today;
}
