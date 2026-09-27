export class VacancyBelongsToAnotherStudio extends Error {
    constructor() {
        super("A vaga pertence a outro estúdio!")
    }
}