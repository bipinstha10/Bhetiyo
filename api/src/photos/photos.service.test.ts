import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { originalKey, previewKey } from "./photo-keys.ts";
import {
  createMemoryQueue,
  createMemoryRepository,
  createMemoryStorage,
  TINY_JPEG,
} from "./photos.fixtures.ts";
import { createPhotosService } from "./photos.service.ts";

const EVENT_ID = "event-1";

describe("photo upload", () => {
  it("keeps the file of a new photo and queues it", async () => {
    const { files, storage } = createMemoryStorage();
    const { repository } = createMemoryRepository();
    const { queued, queue } = createMemoryQueue();

    const result = await createPhotosService(repository, storage, queue).upload(
      EVENT_ID,
      TINY_JPEG,
    );

    assert.equal(result.status, "created");
    assert.equal(files.size, 1);
    assert.equal(queued.length, 1);
  });

  it("removes the file of a duplicate and does not queue it", async () => {
    const { files, storage } = createMemoryStorage();
    const { repository } = createMemoryRepository();
    const { queued, queue } = createMemoryQueue();
    repository.create = async () => null;

    const result = await createPhotosService(repository, storage, queue).upload(
      EVENT_ID,
      TINY_JPEG,
    );

    assert.equal(result.status, "duplicate");
    assert.equal(files.size, 0);
    assert.equal(queued.length, 0);
  });

  it("removes the file when the database fails", async () => {
    const { files, storage } = createMemoryStorage();
    const { repository } = createMemoryRepository();
    const { queue } = createMemoryQueue();
    repository.create = async () => {
      throw new Error("database unavailable");
    };

    await assert.rejects(
      createPhotosService(repository, storage, queue).upload(
        EVENT_ID,
        TINY_JPEG,
      ),
    );
    assert.equal(files.size, 0);
  });

  it("keeps the photo when the queue is down", async (t) => {
    t.mock.method(console, "error", () => {});
    const { files, storage } = createMemoryStorage();
    const { photos, repository } = createMemoryRepository();
    const queue = {
      add: async () => {
        throw new Error("queue unavailable");
      },
    };

    const result = await createPhotosService(repository, storage, queue).upload(
      EVENT_ID,
      TINY_JPEG,
    );

    assert.equal(result.status, "created");
    assert.equal(files.size, 1);
    assert.equal(photos.size, 1);
  });
});

describe("photo deletion", () => {
  const PHOTO_ID = "photo-1";

  function setUp() {
    const { files, storage } = createMemoryStorage();
    const { photos, repository } = createMemoryRepository([
      {
        id: PHOTO_ID,
        eventId: EVENT_ID,
        eventDate: "2027-01-01",
        status: "ready",
      },
    ]);
    files.set(originalKey(EVENT_ID, PHOTO_ID), TINY_JPEG);
    files.set(previewKey(EVENT_ID, PHOTO_ID), TINY_JPEG);
    const { queue } = createMemoryQueue();

    return {
      files,
      photos,
      storage,
      service: createPhotosService(repository, storage, queue),
    };
  }

  it("removes the photo and both files", async () => {
    const { files, photos, service } = setUp();

    assert.equal(await service.delete(EVENT_ID, PHOTO_ID), true);
    assert.equal(photos.size, 0);
    assert.equal(files.size, 0);
  });

  it("does not touch a photo from another event", async () => {
    const { files, photos, service } = setUp();

    assert.equal(await service.delete("event-2", PHOTO_ID), false);
    assert.equal(photos.size, 1);
    assert.equal(files.size, 2);
  });

  it("keeps the photo listed when its files cannot be deleted", async () => {
    const { photos, service, storage } = setUp();
    storage.delete = async () => {
      throw new Error("disk error");
    };

    await assert.rejects(service.delete(EVENT_ID, PHOTO_ID));
    assert.equal(photos.size, 1);
  });
});
