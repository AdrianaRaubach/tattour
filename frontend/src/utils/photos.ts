import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import type { PhotoUpload } from "@/services/api";

const MAX_WIDTH = 1280;
export const MAX_PHOTOS_PER_UPLOAD = 10;

export type PickedPhoto = PhotoUpload & { uri: string };

async function toUpload(asset: ImagePicker.ImagePickerAsset): Promise<PickedPhoto> {
  const context = ImageManipulator.manipulate(asset.uri);
  if (asset.width > MAX_WIDTH) context.resize({ width: MAX_WIDTH });
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.7, base64: true });
  return { uri: saved.uri, mimeType: "image/jpeg", base64: saved.base64 ?? "" };
}

export async function pickPhotos(limit = MAX_PHOTOS_PER_UPLOAD): Promise<PickedPhoto[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: true,
    selectionLimit: limit,
    quality: 1,
  });
  if (result.canceled) return [];

  return Promise.all(result.assets.slice(0, limit).map(toUpload));
}

export async function pickProfilePhoto(): Promise<PickedPhoto | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  });
  if (result.canceled) return null;

  return toUpload(result.assets[0]);
}

const SELFIE_WIDTH = 640;

export async function toSelfie(uri: string, width: number): Promise<PhotoUpload> {
  const context = ImageManipulator.manipulate(uri);
  if (width > SELFIE_WIDTH) context.resize({ width: SELFIE_WIDTH });
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true });
  return { mimeType: "image/jpeg", base64: saved.base64 ?? "" };
}
