export class TattooStudioNotFoundError extends Error {
    constructor() {
        super("Perfil de estúdio não encontrado")
    }
}