import { createHash, randomUUID } from "node:crypto";
import { isJpeg } from "./jpeg.ts";
import { originalKey, previewKey } from "./photo-keys.ts";
import type {
  Photo,
  PhotoQueue,
  PhotoSize,
  PhotosRepository,
  PhotoStorage,
  UploadResult,
} from "./photos.interface.ts";

export function createPhotosService(
  repository: PhotosRepository,
  storage: PhotoStorage,
  queue: PhotoQueue,
) {
  async function enqueue(photoId: string): Promise<void> {
    // The worker regularly requeues unfinished photos, so the upload still counts.
    try {
      await queue.add(photoId);
    } catch (error) {
      console.error(`Photo ${photoId}: could not be queued:`, error);
    }
  }

  return {
    async upload(eventId: string, data: Buffer): Promise<UploadResult> {
      if (!isJpeg(data)) {
        return { status: "notJpeg" };
      }

      const id = randomUUID();
      const key = originalKey(eventId, id);
      let recorded = false;

      try {
        await storage.save(key, data);

        const photo = await repository.create({
          id,
          eventId,
          sha256: createHash("sha256").update(data).digest("hex"),
          sizeBytes: data.length,
        });

        if (!photo) {
          return { status: "duplicate" };
        }

        recorded = true;
        await enqueue(id);

        return { status: "created", photo };
      } finally {
        if (!recorded) {
          await storage.delete(key);
        }
      }
    },

    async list(eventId: string): Promise<Photo[]> {
      return repository.listByEvent(eventId);
    },

    async getFile(photoId: string, size: PhotoSize): Promise<Buffer | null> {
      const photo = await repository.find(photoId);

      if (photo?.status !== "ready") {
        return null;
      }

      const keyFor = size === "original" ? originalKey : previewKey;

      return storage.read(keyFor(photo.eventId, photo.id));
    },
  };
}

export type PhotosService = ReturnType<typeof createPhotosService>;
