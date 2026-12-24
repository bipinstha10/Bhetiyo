import { originalKey, previewKey } from "./photo-keys.ts";
import type {
  ImageProcessor,
  PhotoQueue,
  PhotosRepository,
  PhotoStorage,
} from "./photos.interface.ts";

interface PhotoProcessingDependencies {
  repository: PhotosRepository;
  storage: PhotoStorage;
  images: ImageProcessor;
  queue: PhotoQueue;
}

export function createPhotoProcessingService({
  repository,
  storage,
  images,
  queue,
}: PhotoProcessingDependencies) {
  return {
    async process(photoId: string): Promise<void> {
      const photo = await repository.find(photoId);

      if (photo?.status !== "processing") {
        return;
      }

      const original = await storage.read(originalKey(photo.eventId, photo.id));
      const preview = await images.createPreview(original);

      await storage.save(previewKey(photo.eventId, photo.id), preview);
      await repository.setStatus(photo.id, "ready");
    },

    async giveUp(photoId: string): Promise<void> {
      await repository.setStatus(photoId, "failed");
    },

    async requeueUnfinished(): Promise<void> {
      const photoIds = await repository.listProcessingIds();

      for (const photoId of photoIds) {
        await queue.add(photoId);
      }
    },
  };
}

export type PhotoProcessingService = ReturnType<
  typeof createPhotoProcessingService
>;
