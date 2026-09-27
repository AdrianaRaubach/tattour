export class VacancyNotFoundError extends Error {
    constructor() {
        super("A vaga não foi encontrada")
    }
}