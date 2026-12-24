export interface NewPhoto {
  id: string;
  eventId: string;
  sha256: string;
  sizeBytes: number;
}

export interface Photo {
  id: string;
  sizeBytes: number;
}

export type UploadResult =
  | { status: "created"; photo: Photo }
  | { status: "duplicate" }
  | { status: "notJpeg" };

export interface PhotosRepository {
  create(photo: NewPhoto): Promise<Photo | null>;
}

export interface PhotoStorage {
  save(key: string, data: Buffer): Promise<void>;
  delete(key: string): Promise<void>;
}
