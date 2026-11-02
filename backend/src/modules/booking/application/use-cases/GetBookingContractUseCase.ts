import type { Address } from "../../../../shared/domain/entities/Address.js";
import type { TattooArtistRepository } from "../../../tattoo-artist/domain/repositories/TattooArtistRepository.js";
import type { TattooStudioRepository } from "../../../tattoo-studio/domain/repositories/TattooStudioRepository.js";
import type { ContractAddress, StudioStructure } from "../../domain/entities/BookingContract.js";
import { BookingNotFoundError, InvalidBookingStatusChangeError } from "../../domain/errors/BookingErrors.js";
import type { BookingRepository } from "../../domain/repositories/BookingRepository.js";
import type { ContractGenerator } from "../../domain/services/ContractGenerator.js";
import { cancellationPolicyOf } from "../../domain/services/cancellationPolicy.js";
import type { TattooStudio } from "../../../tattoo-studio/domain/entities/TattooStudio.js";
import { resolveParticipantRole } from "../bookingAccess.js";

const toContractAddress = (address: Address): ContractAddress => ({
    zipCode: address.zipCode,
    state: address.state,
    city: address.city,
    neighborhood: address.neighborhood,
    street: address.street,
    number: address.number,
    complement: address.complement,
});

const studioStructureOf = (studio: TattooStudio): StudioStructure => {
    const activeOf = (kind: string) => studio.additionalInformation
        .filter((item) => item.kind === kind && item.active)
        .map((item) => item.description);

    return {
        standardFacilities: activeOf("STANDARD_FACILITIES"),
        amenities: activeOf("AMENITIES"),
        accessibility: activeOf("ACCESSIBILITY"),
    };
};

export type BookingContractFile = {
    fileName: string;
    content: Buffer;
};

export class GetBookingContractUseCase {
    constructor(
        private readonly bookingRepository: BookingRepository,
        private readonly tattooArtistRepository: TattooArtistRepository,
        private readonly tattooStudioRepository: TattooStudioRepository,
        private readonly contractGenerator: ContractGenerator,
    ) {}

    async execute(request: { bookingId: string; userId: string }): Promise<BookingContractFile> {
        const booking = await this.bookingRepository.findById(request.bookingId);
        if (!booking) {
            throw new BookingNotFoundError();
        }

        await resolveParticipantRole(request.userId, booking, this.tattooArtistRepository, this.tattooStudioRepository);

        if (booking.status !== "APPROVED") {
            throw new InvalidBookingStatusChangeError("O contrato só fica disponível para agendamentos aprovados");
        }

        const [studio, artist] = await Promise.all([
            this.tattooStudioRepository.findById(booking.tattooStudioId),
            this.tattooArtistRepository.findById(booking.tattooArtistId),
        ]);
        if (!studio || !artist) {
            throw new BookingNotFoundError();
        }

        const content = await this.contractGenerator.generate({
            bookingId: booking.id,
            issuedAt: new Date(),
            status: booking.status,
            chargeType: booking.chargeType,
            totalAmount: booking.totalAmount,
            days: booking.days,
            studio: { name: studio.tattooStudioName, cnpj: studio.cnpj, address: toContractAddress(studio.address) },
            tattooArtist: { name: artist.name, cpf: artist.cpf, address: toContractAddress(artist.address) },
            studioStructure: studioStructureOf(studio),
            cancellationPolicy: cancellationPolicyOf(booking.chargeType, booking.days, booking.totalAmount),
        });

        return { fileName: `contrato-${booking.id}.pdf`, content };
    }
}
