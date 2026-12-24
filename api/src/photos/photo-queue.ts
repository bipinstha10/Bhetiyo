import { Queue } from "bullmq";
import {
  PHOTO_JOB_ATTEMPTS,
  PHOTO_JOB_NAME,
  PHOTO_JOB_RETRY_DELAY_MS,
  PHOTO_QUEUE_NAME,
} from "./photos.constants.ts";
import type { PhotoQueue } from "./photos.interface.ts";

export interface PhotoJobData {
  photoId: string;
}

export interface RedisConnection {
  host: string;
  port: number;
}

export function createPhotoQueue(
  connection: RedisConnection,
): PhotoQueue & { close(): Promise<void> } {
  const queue = new Queue<PhotoJobData>(PHOTO_QUEUE_NAME, {
    // Fail straight away when Redis is down instead of leaving uploads hanging.
    connection: {
      ...connection,
      enableOfflineQueue: false,
      maxRetriesPerRequest: 1,
    },
    defaultJobOptions: {
      attempts: PHOTO_JOB_ATTEMPTS,
      backoff: { type: "exponential", delay: PHOTO_JOB_RETRY_DELAY_MS },
      removeOnComplete: true,
      removeOnFail: true,
    },
  });

  queue.on("error", (error) => {
    console.error("Photo queue error:", error.message);
  });

  return {
    async add(photoId) {
      // Using the photo's id as the job id stops it being queued twice.
      await queue.add(PHOTO_JOB_NAME, { photoId }, { jobId: photoId });
    },

    async close() {
      await queue.close();
    },
  };
}
