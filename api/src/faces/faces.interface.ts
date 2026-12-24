export type Embedding = number[];

export interface PhotoFaces {
  photoId: string;
  eventId: string;
  deleteAfter: string;
  embeddings: Embedding[];
}

export interface FacesRepository {
  replaceForPhoto(faces: PhotoFaces): Promise<void>;
  findPhotoIds(
    eventId: string,
    face: Embedding,
    maxDistance: number,
  ): Promise<string[]>;
  deleteExpired(): Promise<number>;
}

export interface FaceFinder {
  findFaces(image: Buffer): Promise<Embedding[]>;
}

export class FaceServiceUnavailableError extends Error {}

export class UnreadableImageError extends Error {}
