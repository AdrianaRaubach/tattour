export class NotImplementedError extends Error {
    constructor(message = "Método não implementado") {
        super(message);
        this.name = "NotImplementedError";
    }
}