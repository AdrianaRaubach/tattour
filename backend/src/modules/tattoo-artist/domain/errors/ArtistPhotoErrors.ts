export class ArtistPhotoNotFoundError extends Error {
    constructor() {
        super("Foto não encontrada");
    }
}

export class InvalidArtistPhotoError extends Error {}

export class InvalidArtistProfileDataError extends Error {}
