export class BookingNotFoundError extends Error {
    constructor() {
        super("Agendamento não encontrado");
    }
}

export class InvalidBookingError extends Error {}

export class DateUnavailableError extends Error {}

export class InvalidBookingStatusChangeError extends Error {}

export class InvalidReviewError extends Error {}

export class ReviewNotAvailableError extends Error {}

export class ReviewAlreadySubmittedError extends Error {
    constructor() {
        super("Você já avaliou este agendamento");
    }
}
