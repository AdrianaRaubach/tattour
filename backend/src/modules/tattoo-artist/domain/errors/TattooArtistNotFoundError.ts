export class TattooArtistNotFoundError extends Error {
    constructor() {
        super("Perfil de tatuador não encontrado")
    }
}