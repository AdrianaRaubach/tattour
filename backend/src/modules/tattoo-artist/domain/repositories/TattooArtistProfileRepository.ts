import type {
    ArtistPhotoFile,
    TattooArtistPortfolio,
    TattooArtistProfile,
} from "../entities/TattooArtistProfile.js";

export interface TattooArtistProfileRepository {
    findProfile(tattooArtistId: string): Promise<Omit<TattooArtistProfile, "id" | "name"> | null>;
    updateBiography(tattooArtistId: string, biography: string): Promise<void>;
    setProfilePhoto(tattooArtistId: string, photo: ArtistPhotoFile): Promise<void>;
    deleteProfilePhoto(tattooArtistId: string): Promise<void>;
    findProfilePhotoFile(tattooArtistId: string): Promise<ArtistPhotoFile | null>;

    findPortfolio(tattooArtistId: string): Promise<TattooArtistPortfolio>;
    updatePortfolioDescription(tattooArtistId: string, description: string): Promise<void>;
    addPortfolioPhotos(tattooArtistId: string, photos: ArtistPhotoFile[]): Promise<void>;
    findPortfolioPhotoOwnerId(photoId: string): Promise<string | null>;
    deletePortfolioPhoto(photoId: string): Promise<void>;
    findPortfolioPhotoFile(photoId: string): Promise<ArtistPhotoFile | null>;
}
