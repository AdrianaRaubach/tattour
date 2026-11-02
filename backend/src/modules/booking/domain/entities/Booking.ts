import type { ProfileRole } from "./BookingReview.js";

export type BookingStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED" | "NO_SHOW";
export type ChargeType = "DAILY_RATE" | "PERCENTAGE";

export const ACTIVE_BOOKING_STATUSES: BookingStatus[] = ["PENDING", "APPROVED"];

export type BookingDay = {
    date: string;
    dailyRate: number | null;
    percentageValue: number | null;
};

export type Booking = {
    id: string;
    tattooArtistId: string;
    tattooStudioId: string;
    chargeType: ChargeType;
    status: BookingStatus;
    totalAmount: number | null;
    cancelledBy: ProfileRole | null;
    cancelledAt: Date | null;
    penaltyPercentage: number | null;
    penaltyAmount: number | null;
    penaltyPaidBy: ProfileRole | null;
    days: BookingDay[];
    tattooArtist: { id: string; name: string };
    tattooStudio: {
        id: string;
        tattooStudioName: string;
        address: { city: string; state: string; neighborhood: string; street: string; number: string };
    };
    createdAt: Date;
    updatedAt: Date;
};

export type BookingCancellation = {
    status: "CANCELLED" | "NO_SHOW";
    cancelledBy: ProfileRole;
    penaltyPercentage: number;
    penaltyAmount: number | null;
};

export type NewBooking = {
    tattooArtistId: string;
    tattooStudioId: string;
    chargeType: ChargeType;
    totalAmount: number | null;
    days: BookingDay[];
};
