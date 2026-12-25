import type { PHOTO_SIZES, PHOTO_STATUSES } from "./photos.constants.ts";

export type PhotoStatus = (typeof PHOTO_STATUSES)[number];
export type PhotoSize = (typeof PHOTO_SIZES)[number];

export interface NewPhoto {
  id: string;
  eventId: string;
  sha256: string;
  sizeBytes: number;
}

export interface Photo {
  id: string;
  sizeBytes: number;
  status: PhotoStatus;
}

export interface StoredPhoto {
  id: string;
  eventId: string;
  eventDate: string;
  status: PhotoStatus;
}

export type UploadResult =
  | { status: "created"; photo: Photo }
  | { status: "duplicate" }
  | { status: "notJpeg" };

export interface PhotosRepository {
  create(photo: NewPhoto): Promise<Photo | null>;
  find(id: string): Promise<StoredPhoto | null>;
  listByEvent(eventId: string): Promise<Photo[]>;
  listProcessingIds(): Promise<string[]>;
  setStatus(id: string, status: PhotoStatus): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface PhotoStorage {
  save(key: string, data: Buffer): Promise<void>;
  read(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
  deleteFolder(key: string): Promise<void>;
}

export interface PhotoQueue {
  add(photoId: string): Promise<void>;
}

export interface ImageProcessor {
  createPreview(original: Buffer): Promise<Buffer>;
}
