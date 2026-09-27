export class PositionIsNotAvailable extends Error {
    constructor() {
        super("A vaga não foi encontrada ou não está mais disponível")
    }
}