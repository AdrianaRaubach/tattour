export type ArtistPhotoFile = {
    mimeType: string;
    data: Buffer;
};

export type PortfolioPhotoSummary = {
    id: string;
    url: string;
};

export type TattooArtistProfile = {
    id: string;
    name: string;
    biography: string;
    profilePhotoUrl: string | null;
    identityVerified: boolean;
};

export type TattooArtistPortfolio = {
    tattooArtistId: string;
    description: string;
    photos: PortfolioPhotoSummary[];
};
