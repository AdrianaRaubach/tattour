import type { BookingContract } from "../entities/BookingContract.js";

export interface ContractGenerator {
    generate(contract: BookingContract): Promise<Buffer>;
}
