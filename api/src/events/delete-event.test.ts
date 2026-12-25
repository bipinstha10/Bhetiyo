import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { originalKey } from "../photos/photo-keys.ts";
import { createMemoryStorage, TINY_JPEG } from "../photos/photos.fixtures.ts";
import type { EventsRepository } from "./events.interface.ts";
import { createEventsService } from "./events.service.ts";

const OWNER_ID = "owner-1";
const EVENT_ID = "event-1";
const OTHER_EVENT_ID = "event-10";

function setUp() {
  const { files, storage } = createMemoryStorage();
  const events = new Set([EVENT_ID, OTHER_EVENT_ID]);
  const unused = async (): Promise<never> => {
    throw new Error("not used here");
  };
  const repository: EventsRepository = {
    create: unused,
    listByOwner: unused,
    update: unused,
    setGuestToken: unused,
    findByGuestToken: unused,
    findOwned: async (ownerId, id) =>
      ownerId === OWNER_ID && events.has(id)
        ? { id, name: "Test", date: "2027-01-01", guestToken: null }
        : null,
    delete: async (_ownerId, id) => {
      events.delete(id);
    },
  };
  files.set(originalKey(EVENT_ID, "photo-1"), TINY_JPEG);
  files.set(originalKey(OTHER_EVENT_ID, "photo-2"), TINY_JPEG);

  return {
    events,
    files,
    storage,
    service: createEventsService(repository, storage),
  };
}

describe("event deletion", () => {
  it("removes the event and only its own files", async () => {
    const { events, files, service } = setUp();

    assert.equal(await service.delete(OWNER_ID, EVENT_ID), true);
    assert.deepEqual([...events], [OTHER_EVENT_ID]);
    assert.deepEqual([...files.keys()], [
      originalKey(OTHER_EVENT_ID, "photo-2"),
    ]);
  });

  it("does nothing for someone who does not own the event", async () => {
    const { events, files, service } = setUp();

    assert.equal(await service.delete("someone-else", EVENT_ID), false);
    assert.equal(events.size, 2);
    assert.equal(files.size, 2);
  });

  it("keeps the event listed when its files cannot be deleted", async () => {
    const { events, service, storage } = setUp();
    storage.deleteFolder = async () => {
      throw new Error("disk error");
    };

    await assert.rejects(service.delete(OWNER_ID, EVENT_ID));
    assert.equal(events.size, 2);
  });
});
