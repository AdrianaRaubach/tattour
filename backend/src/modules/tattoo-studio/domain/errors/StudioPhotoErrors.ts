export class StudioEnvironmentNotFoundError extends Error {
    constructor() {
        super("Ambiente não encontrado");
    }
}

export class StudioPhotoNotFoundError extends Error {
    constructor() {
        super("Foto não encontrada");
    }
}

export class InvalidStudioPhotoError extends Error {}
