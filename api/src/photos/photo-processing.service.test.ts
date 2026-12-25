import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { FACE_EMBEDDING_SIZE } from "../faces/faces.constants.ts";
import {
  FaceServiceUnavailableError,
  type PhotoFaces,
} from "../faces/faces.interface.ts";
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
const EVENT_DATE = "2027-02-14";
const DELETE_AFTER = "2027-03-16";
const EMBEDDING = Array.from({ length: FACE_EMBEDDING_SIZE }, () => 0.1);

function setUp(status: PhotoStatus = "processing", today = EVENT_DATE) {
  const { files, storage } = createMemoryStorage();
  const { photos, repository } = createMemoryRepository([
    { id: PHOTO_ID, eventId: EVENT_ID, eventDate: EVENT_DATE, status },
  ]);
  const { queued, queue } = createMemoryQueue();
  const images = { createPreview: async () => PREVIEW };
  const faceFinder = { findFaces: async () => [EMBEDDING, EMBEDDING] };
  const savedFaces: PhotoFaces[] = [];
  const facesRepository = {
    replaceForPhoto: async (faces: PhotoFaces) => {
      savedFaces.push(faces);
    },
  };
  files.set(originalKey(EVENT_ID, PHOTO_ID), TINY_JPEG);

  return {
    faceFinder,
    files,
    images,
    photos,
    queued,
    savedFaces,
    service: createPhotoProcessingService({
      repository,
      storage,
      images,
      queue,
      faceFinder,
      facesRepository,
      now: () => new Date(`${today}T12:00:00Z`),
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

  it("saves the faces with a deletion date 30 days after the event", async () => {
    const { savedFaces, service } = setUp();

    await service.process(PHOTO_ID);

    assert.deepEqual(savedFaces, [
      {
        photoId: PHOTO_ID,
        eventId: EVENT_ID,
        deleteAfter: DELETE_AFTER,
        embeddings: [EMBEDDING, EMBEDDING],
      },
    ]);
  });

  it("uses the new event date when it changes while finding faces", async () => {
    const { faceFinder, photos, savedFaces, service } = setUp();
    faceFinder.findFaces = async () => {
      photos.set(PHOTO_ID, {
        ...photos.get(PHOTO_ID)!,
        eventDate: "2027-03-01",
      });

      return [EMBEDDING];
    };

    await service.process(PHOTO_ID);

    assert.equal(savedFaces[0].deleteAfter, "2027-03-31");
  });

  it("creates no face data once the deletion date has passed", async () => {
    const lastDay = setUp("processing", DELETE_AFTER);
    const dayAfter = setUp("processing", "2027-03-17");

    await lastDay.service.process(PHOTO_ID);
    await dayAfter.service.process(PHOTO_ID);

    assert.equal(lastDay.savedFaces.length, 1);
    assert.equal(dayAfter.savedFaces.length, 0);
    assert.equal(dayAfter.photos.get(PHOTO_ID)?.status, "ready");
  });

  it("gives up on a bad photo, but not when the face service is down", async () => {
    const bad = setUp();
    const serviceDown = setUp();

    await bad.service.giveUp(PHOTO_ID, new Error("damaged photo"));
    await serviceDown.service.giveUp(
      PHOTO_ID,
      new FaceServiceUnavailableError(),
    );

    assert.equal(bad.photos.get(PHOTO_ID)?.status, "failed");
    assert.equal(serviceDown.photos.get(PHOTO_ID)?.status, "processing");
  });

  it("ignores photos that are finished or deleted", async () => {
    const { files, service } = setUp("ready");

    await service.process(PHOTO_ID);
    await service.process("deleted-photo");

    assert.equal(files.has(previewKey(EVENT_ID, PHOTO_ID)), false);
  });

  it("leaves nothing behind when the photo is deleted meanwhile", async () => {
    const { files, images, photos, savedFaces, service } = setUp();
    images.createPreview = async () => {
      photos.delete(PHOTO_ID);

      return PREVIEW;
    };

    await service.process(PHOTO_ID);

    assert.equal(files.has(previewKey(EVENT_ID, PHOTO_ID)), false);
    assert.equal(savedFaces.length, 0);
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
