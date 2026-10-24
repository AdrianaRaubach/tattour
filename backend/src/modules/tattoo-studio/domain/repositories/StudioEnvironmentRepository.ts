import type { StudioEnvironment, StudioPhotoFile } from "../entities/StudioEnvironment.js";

export interface StudioEnvironmentRepository {
    findByTattooStudioId(tattooStudioId: string): Promise<StudioEnvironment[]>;
    findById(id: string): Promise<StudioEnvironment | null>;
    create(tattooStudioId: string, name: string, photos: StudioPhotoFile[]): Promise<StudioEnvironment>;
    delete(id: string): Promise<void>;
    addPhotos(environmentId: string, photos: StudioPhotoFile[]): Promise<StudioEnvironment>;
    findPhotoStudioId(photoId: string): Promise<string | null>;
    deletePhoto(photoId: string): Promise<void>;
    findPhotoFile(photoId: string): Promise<StudioPhotoFile | null>;
    findCoverPhotoUrls(tattooStudioIds: string[]): Promise<Map<string, string>>;
}
