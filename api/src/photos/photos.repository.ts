import type { Database } from "../db.ts";
import type { PhotosRepository } from "./photos.interface.ts";
import { photos } from "./photos.model.ts";

export function createPhotosRepository(database: Database): PhotosRepository {
  return {
    async create(photo) {
      const [created] = await database
        .insert(photos)
        .values(photo)
        .onConflictDoNothing({ target: [photos.eventId, photos.sha256] })
        .returning({ id: photos.id, sizeBytes: photos.sizeBytes });

      return created ?? null;
    },
  };
}
