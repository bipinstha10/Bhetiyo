import { faceDeletionDate, isPast } from "../faces/face-retention.ts";
import {
  FaceServiceUnavailableError,
  type FaceFinder,
  type FacesRepository,
} from "../faces/faces.interface.ts";
import { originalKey, previewKey } from "./photo-keys.ts";
import type {
  ImageProcessor,
  PhotoQueue,
  PhotosRepository,
  PhotoStorage,
  StoredPhoto,
} from "./photos.interface.ts";

interface PhotoProcessingDependencies {
  repository: PhotosRepository;
  storage: PhotoStorage;
  images: ImageProcessor;
  queue: PhotoQueue;
  faceFinder: FaceFinder;
  facesRepository: Pick<FacesRepository, "replaceForPhoto">;
  now?: () => Date;
}

export function createPhotoProcessingService({
  repository,
  storage,
  images,
  queue,
  faceFinder,
  facesRepository,
  now = () => new Date(),
}: PhotoProcessingDependencies) {
  async function saveFaces(photo: StoredPhoto, preview: Buffer): Promise<void> {
    // Too late to keep face data for this event, so don't create any.
    if (isPast(faceDeletionDate(photo.eventDate), now())) {
      return;
    }

    const embeddings = await faceFinder.findFaces(preview);
    // Finding faces takes a while, and the event date may have changed since.
    const latest = await repository.find(photo.id);

    if (!latest) {
      return;
    }

    const deleteAfter = faceDeletionDate(latest.eventDate);

    if (isPast(deleteAfter, now())) {
      return;
    }

    await facesRepository.replaceForPhoto({
      photoId: photo.id,
      eventId: photo.eventId,
      deleteAfter,
      embeddings,
    });
  }

  return {
    async process(photoId: string): Promise<void> {
      const photo = await repository.find(photoId);

      if (photo?.status !== "processing") {
        return;
      }

      const original = await storage.read(originalKey(photo.eventId, photo.id));
      const preview = await images.createPreview(original);

      await storage.save(previewKey(photo.eventId, photo.id), preview);

      // The photographer may have deleted the photo in the meantime.
      if (!(await repository.find(photo.id))) {
        await storage.delete(previewKey(photo.eventId, photo.id));

        return;
      }

      await saveFaces(photo, preview);
      await repository.setStatus(photo.id, "ready");
    },

    async giveUp(photoId: string, reason: unknown): Promise<void> {
      // Nothing is wrong with the photo, so leave it to be requeued later.
      if (reason instanceof FaceServiceUnavailableError) {
        return;
      }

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
