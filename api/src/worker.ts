import { CLEANUP_INTERVAL_MS } from "./cleanup/cleanup.constants.ts";
import { createCleanupService } from "./cleanup/cleanup.service.ts";
import { FACE_SERVICE_URL, PHOTO_STORAGE_DIR, REDIS } from "./config.ts";
import { db, pool } from "./db.ts";
import { createFacesRepository } from "./faces/faces.repository.ts";
import { createHttpFaceFinder } from "./faces/http-face-finder.ts";
import { createDiskPhotoStorage } from "./photos/disk-photo-storage.ts";
import { createPhotoProcessingService } from "./photos/photo-processing.service.ts";
import { createPhotoQueue } from "./photos/photo-queue.ts";
import { createPhotoWorker } from "./photos/photo-worker.ts";
import { PHOTO_REQUEUE_INTERVAL_MS } from "./photos/photos.constants.ts";
import { createPhotosRepository } from "./photos/photos.repository.ts";
import { createSharpImageProcessor } from "./photos/sharp-image-processor.ts";
import { startRepeatingTask } from "./repeat-task.ts";
import { createSessionsRepository } from "./sessions/sessions.repository.ts";

const queue = createPhotoQueue(REDIS);
const facesRepository = createFacesRepository(db);
const service = createPhotoProcessingService({
  repository: createPhotosRepository(db),
  storage: createDiskPhotoStorage(PHOTO_STORAGE_DIR),
  images: createSharpImageProcessor(),
  queue,
  faceFinder: createHttpFaceFinder(FACE_SERVICE_URL),
  facesRepository,
});
const worker = createPhotoWorker(service, REDIS);

const cleanup = createCleanupService(
  facesRepository,
  createSessionsRepository(db),
);

await worker.waitUntilReady();

const stopTasks = [
  await startRepeatingTask({
    name: "Requeueing unfinished photos",
    intervalMs: PHOTO_REQUEUE_INTERVAL_MS,
    run: service.requeueUnfinished,
  }),
  await startRepeatingTask({
    name: "Deleting expired data",
    intervalMs: CLEANUP_INTERVAL_MS,
    run: cleanup.deleteExpired,
  }),
];

console.log("Photo worker running");

async function shutDown() {
  stopTasks.forEach((stop) => stop());

  // Closing fails when Redis is already gone, and there is nothing left to save.
  try {
    await worker.close();
    await queue.close();
  } catch (error) {
    console.error("Redis did not close cleanly:", error);
  }

  await pool.end();
  process.exit();
}

process.once("SIGINT", shutDown);
process.once("SIGTERM", shutDown);
