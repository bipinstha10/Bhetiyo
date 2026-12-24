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

const queue = createPhotoQueue(REDIS);
const service = createPhotoProcessingService({
  repository: createPhotosRepository(db),
  storage: createDiskPhotoStorage(PHOTO_STORAGE_DIR),
  images: createSharpImageProcessor(),
  queue,
  faceFinder: createHttpFaceFinder(FACE_SERVICE_URL),
  facesRepository: createFacesRepository(db),
});
const worker = createPhotoWorker(service, REDIS);

async function requeueUnfinished() {
  try {
    await service.requeueUnfinished();
  } catch (error) {
    console.error("Could not requeue unfinished photos:", error);
  }
}

await worker.waitUntilReady();
await requeueUnfinished();
const requeueTimer = setInterval(requeueUnfinished, PHOTO_REQUEUE_INTERVAL_MS);

console.log("Photo worker running");

async function shutDown() {
  clearInterval(requeueTimer);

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
