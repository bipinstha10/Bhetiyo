import assert from "node:assert/strict";
import { describe, it } from "node:test";
import Fastify from "fastify";
import { HTTP_STATUS } from "../http.constants.ts";
import { GUEST_EVENT_PATH } from "./events.constants.ts";
import { createGetGuestEventHandler } from "./events.handler.ts";
import type { Event, EventsRepository } from "./events.interface.ts";
import { createMemoryStorage } from "../photos/photos.fixtures.ts";
import { createEventsService } from "./events.service.ts";

const OWNER_ID = "owner-1";

function setUp() {
  const event: Event = {
    id: "event-1",
    name: "Test Event",
    date: "2027-02-14",
    guestToken: null,
  };
  const repository: EventsRepository = {
    create: async () => event,
    listByOwner: async () => [event],
    findOwned: async () => event,
    setGuestToken: async (ownerId, eventId, guestToken) => {
      if (ownerId !== OWNER_ID || eventId !== event.id) {
        return false;
      }

      event.guestToken = guestToken;

      return true;
    },
    update: async () => event,
    delete: async () => {},
    findByGuestToken: async (guestToken) =>
      event.guestToken === guestToken ? event : null,
  };
  const service = createEventsService(
    repository,
    createMemoryStorage().storage,
  );
  const app = Fastify();
  app.get(GUEST_EVENT_PATH, createGetGuestEventHandler(service));

  return {
    event,
    service,
    open: (guestToken: string) => app.inject(`/guest/${guestToken}`),
  };
}

describe("guest link", () => {
  it("shows a guest only the event's name and date", async () => {
    const { event, open, service } = setUp();
    const guestToken = await service.replaceGuestToken(OWNER_ID, event.id);

    const response = await open(guestToken!);

    assert.equal(response.statusCode, HTTP_STATUS.ok);
    assert.deepEqual(response.json(), { name: event.name, date: event.date });
  });

  it("stops the old link working when it is replaced", async () => {
    const { event, open, service } = setUp();
    const oldToken = await service.replaceGuestToken(OWNER_ID, event.id);
    const newToken = await service.replaceGuestToken(OWNER_ID, event.id);

    assert.notEqual(oldToken, newToken);
    assert.equal((await open(oldToken!)).statusCode, HTTP_STATUS.notFound);
    assert.equal((await open(newToken!)).statusCode, HTTP_STATUS.ok);
  });

  it("only lets the owner replace the link", async () => {
    const { event, service } = setUp();

    assert.equal(await service.replaceGuestToken("someone-else", event.id), null);
    assert.equal(event.guestToken, null);
  });
});
