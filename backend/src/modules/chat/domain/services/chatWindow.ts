import type { Booking } from "../../../booking/domain/entities/Booking.js";
import { lastBookingDate } from "../../../booking/domain/services/bookingPeriod.js";
import type { ChatState } from "../entities/ChatMessage.js";

export function chatStateOf(booking: Booking, today: string): ChatState {
    if (booking.status === "REJECTED") return { open: false, closedReason: "REJECTED" };
    if (booking.status === "CANCELLED") return { open: false, closedReason: "CANCELLED" };
    if (booking.status === "NO_SHOW") return { open: false, closedReason: "NO_SHOW" };
    if (lastBookingDate(booking) < today) return { open: false, closedReason: "FINISHED" };
    return { open: true, closedReason: null };
}
