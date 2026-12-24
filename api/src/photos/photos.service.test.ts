import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { TINY_JPEG } from "./photos.fixtures.ts";
import type { PhotosRepository, PhotoStorage } from "./photos.interface.ts";
import { createPhotosService } from "./photos.service.ts";

const EVENT_ID = "event-1";

function createMemoryStorage() {
  const files = new Map<string, Buffer>();
  const storage: PhotoStorage = {
    async save(key, data) {
      files.set(key, data);
    },
    async delete(key) {
      files.delete(key);
    },
  };

  return { files, storage };
}

describe("photo upload", () => {
  it("keeps the file of a new photo", async () => {
    const { files, storage } = createMemoryStorage();
    const repository: PhotosRepository = {
      create: async ({ id, sizeBytes }) => ({ id, sizeBytes }),
    };

    const result = await createPhotosService(repository, storage).upload(
      EVENT_ID,
      TINY_JPEG,
    );

    assert.equal(result.status, "created");
    assert.equal(files.size, 1);
  });

  it("removes the file of a duplicate", async () => {
    const { files, storage } = createMemoryStorage();
    const repository: PhotosRepository = { create: async () => null };

    const result = await createPhotosService(repository, storage).upload(
      EVENT_ID,
      TINY_JPEG,
    );

    assert.equal(result.status, "duplicate");
    assert.equal(files.size, 0);
  });

  it("removes the file when the database fails", async () => {
    const { files, storage } = createMemoryStorage();
    const repository: PhotosRepository = {
      create: async () => {
        throw new Error("database unavailable");
      },
    };

    await assert.rejects(
      createPhotosService(repository, storage).upload(EVENT_ID, TINY_JPEG),
    );
    assert.equal(files.size, 0);
  });
});
