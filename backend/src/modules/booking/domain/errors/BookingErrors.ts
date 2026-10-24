export class BookingNotFoundError extends Error {
    constructor() {
        super("Agendamento não encontrado");
    }
}

export class InvalidBookingError extends Error {}

export class DateUnavailableError extends Error {}

export class InvalidBookingStatusChangeError extends Error {}
