export class ForbiddenError extends Error {
    constructor(message = "Você não tem permissão para esta ação") {
        super(message);
        this.name = "ForbiddenError";
    }
}
