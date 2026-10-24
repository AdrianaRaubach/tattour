export type StudioPhotoSummary = {
    id: string;
    url: string;
};

export type StudioEnvironment = {
    id: string;
    tattooStudioId: string;
    name: string;
    photos: StudioPhotoSummary[];
    createdAt: Date;
};

export type StudioPhotoFile = {
    mimeType: string;
    data: Buffer;
};
