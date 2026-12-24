export type Embedding = number[];

export interface PhotoFaces {
  photoId: string;
  eventId: string;
  deleteAfter: string;
  embeddings: Embedding[];
}

export interface FacesRepository {
  replaceForPhoto(faces: PhotoFaces): Promise<void>;
}

export interface FaceFinder {
  findFaces(image: Buffer): Promise<Embedding[]>;
}

export class FaceServiceUnavailableError extends Error {}
