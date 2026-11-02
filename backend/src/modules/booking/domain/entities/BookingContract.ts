import type { BookingDay, BookingStatus, ChargeType } from "./Booking.js";
import type { CancellationPolicy } from "../services/cancellationPolicy.js";

export type ContractAddress = {
    zipCode: string;
    state: string;
    city: string;
    neighborhood: string;
    street: string;
    number: string;
    complement: string;
};

export type BookingContract = {
    bookingId: string;
    issuedAt: Date;
    status: BookingStatus;
    chargeType: ChargeType;
    totalAmount: number | null;
    days: BookingDay[];
    studio: { name: string; cnpj: string; address: ContractAddress };
    tattooArtist: { name: string; cpf: string; address: ContractAddress };
    studioStructure: StudioStructure;
    cancellationPolicy: CancellationPolicy;
};

export type StudioStructure = {
    standardFacilities: string[];
    amenities: string[];
    accessibility: string[];
};
