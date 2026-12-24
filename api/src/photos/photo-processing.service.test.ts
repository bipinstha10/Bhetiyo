import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { originalKey, previewKey } from "./photo-keys.ts";
import { createPhotoProcessingService } from "./photo-processing.service.ts";
import {
  createMemoryQueue,
  createMemoryRepository,
  createMemoryStorage,
  TINY_JPEG,
} from "./photos.fixtures.ts";
import type { PhotoStatus } from "./photos.interface.ts";

const EVENT_ID = "event-1";
const PHOTO_ID = "photo-1";
const PREVIEW = Buffer.from("preview");

function setUp(status: PhotoStatus = "processing") {
  const { files, storage } = createMemoryStorage();
  const { photos, repository } = createMemoryRepository([
    { id: PHOTO_ID, eventId: EVENT_ID, status },
  ]);
  const { queued, queue } = createMemoryQueue();
  const images = { createPreview: async () => PREVIEW };
  files.set(originalKey(EVENT_ID, PHOTO_ID), TINY_JPEG);

  return {
    files,
    images,
    photos,
    queued,
    service: createPhotoProcessingService({
      repository,
      storage,
      images,
      queue,
    }),
  };
}

describe("photo processing", () => {
  it("saves a preview and marks the photo ready", async () => {
    const { files, photos, service } = setUp();

    await service.process(PHOTO_ID);

    assert.equal(files.get(previewKey(EVENT_ID, PHOTO_ID)), PREVIEW);
    assert.equal(photos.get(PHOTO_ID)?.status, "ready");
  });

  it("leaves the photo unfinished when a preview fails, so it can retry", async () => {
    const { images, photos, service } = setUp();
    images.createPreview = async () => {
      throw new Error("damaged photo");
    };

    await assert.rejects(service.process(PHOTO_ID));
    assert.equal(photos.get(PHOTO_ID)?.status, "processing");
  });

  it("ignores photos that are finished or deleted", async () => {
    const { files, service } = setUp("ready");

    await service.process(PHOTO_ID);
    await service.process("deleted-photo");

    assert.equal(files.has(previewKey(EVENT_ID, PHOTO_ID)), false);
  });

  it("requeues only unfinished photos", async () => {
    const unfinished = setUp("processing");
    const failed = setUp("failed");

    await unfinished.service.requeueUnfinished();
    await failed.service.requeueUnfinished();

    assert.deepEqual(unfinished.queued, [PHOTO_ID]);
    assert.deepEqual(failed.queued, []);
  });
});
