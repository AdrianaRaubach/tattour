import { TattooArtist } from "../entities/TattooArtist.js";

export interface TattooArtistRepository {
    create(artist: TattooArtist): Promise<TattooArtist>;
    update(artist: TattooArtist): Promise<TattooArtist>;
    delete(id: string): Promise<void>;
    findById(id: string): Promise<TattooArtist | null>;
    findByUserId(userId: string): Promise<TattooArtist | null>;
    findAll(): Promise<TattooArtist[]>;
    findByCpf(cpf: string): Promise<TattooArtist | null>;
}