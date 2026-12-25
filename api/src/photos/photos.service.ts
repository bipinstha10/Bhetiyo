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

  async function deleteFiles(eventId: string, photoId: string): Promise<void> {
    await storage.delete(originalKey(eventId, photoId));
    await storage.delete(previewKey(eventId, photoId));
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

    async delete(eventId: string, photoId: string): Promise<boolean> {
      const photo = await repository.find(photoId);

      if (photo?.eventId !== eventId) {
        return false;
      }

      // Files go first, so if that fails the photo is still listed and can be
      // deleted again. The second pass catches a preview the worker just saved.
      await deleteFiles(eventId, photoId);
      await repository.delete(photoId);
      await deleteFiles(eventId, photoId);

      return true;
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
