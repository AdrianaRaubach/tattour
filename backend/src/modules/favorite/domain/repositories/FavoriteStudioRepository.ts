export interface FavoriteStudioRepository {
    add(tattooArtistId: string, tattooStudioId: string): Promise<void>;
    remove(tattooArtistId: string, tattooStudioId: string): Promise<void>;
    findStudioIds(tattooArtistId: string): Promise<string[]>;
}
