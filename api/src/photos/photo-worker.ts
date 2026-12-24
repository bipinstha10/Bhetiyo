import { Worker } from "bullmq";
import {
  PHOTO_JOB_ATTEMPTS,
  PHOTO_QUEUE_NAME,
  PHOTO_WORKER_CONCURRENCY,
} from "./photos.constants.ts";
import type { PhotoJobData, RedisConnection } from "./photo-queue.ts";
import type { PhotoProcessingService } from "./photo-processing.service.ts";

export function createPhotoWorker(
  service: PhotoProcessingService,
  connection: RedisConnection,
) {
  const worker = new Worker<PhotoJobData>(
    PHOTO_QUEUE_NAME,
    async (job) => {
      const { photoId } = job.data;
      const attempt = job.attemptsMade + 1;

      try {
        await service.process(photoId);
        console.log(`Photo ${photoId}: done on attempt ${attempt}`);
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        console.error(
          `Photo ${photoId}: attempt ${attempt} of ${PHOTO_JOB_ATTEMPTS} failed: ${reason}`,
        );

        if (attempt >= PHOTO_JOB_ATTEMPTS) {
          await service.giveUp(photoId, error);
        }

        throw error;
      }
    },
    { connection, concurrency: PHOTO_WORKER_CONCURRENCY },
  );

  worker.on("error", (error) => {
    console.error("Photo worker error:", error.message);
  });

  return worker;
}
