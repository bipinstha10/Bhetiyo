import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildApp } from "../app.ts";
import { HTTP_STATUS } from "../http.constants.ts";
import { SESSION_COOKIE_NAME } from "../sessions/sessions.constants.ts";
import { createPhotoLinks } from "./photo-links.ts";
import {
  createMemoryQueue,
  createMemoryRepository,
  createMemoryStorage,
} from "./photos.fixtures.ts";
import type { StoredPhoto } from "./photos.interface.ts";
import { createPhotosService } from "./photos.service.ts";

const OWNED_EVENT = "11111111-1111-4111-8111-111111111111";
const OTHER_EVENT = "22222222-2222-4222-8222-222222222222";
const PHOTO = "33333333-3333-4333-8333-333333333333";
const OTHER_PHOTO = "44444444-4444-4444-8444-444444444444";

function photo(id: string, status: StoredPhoto["status"], eventId = OWNED_EVENT) {
  return { id, eventId, eventDate: "2027-01-01", status };
}

function setUp() {
  const unused = async (): Promise<never> => {
    throw new Error("not used here");
  };
  const { repository } = createMemoryRepository([
    photo(PHOTO, "ready"),
    photo("new-photo", "processing"),
    photo("broken-photo", "failed"),
    photo(OTHER_PHOTO, "ready", OTHER_EVENT),
  ]);

  return buildApp({
    authService: { signUp: unused, logIn: unused },
    eventsService: {
      create: unused,
      list: unused,
      get: async (_userId, id) =>
        id === OWNED_EVENT
          ? { id, name: "Test", date: "2027-01-01", guestToken: null }
          : null,
      update: unused,
      delete: unused,
      replaceGuestToken: unused,
      getByGuestToken: unused,
    },
    photosService: createPhotosService(
      repository,
      createMemoryStorage().storage,
      createMemoryQueue().queue,
    ),
    photoLinks: createPhotoLinks("test-secret"),
    searchService: { search: unused },
    healthService: { isHealthy: unused },
    sessionsService: {
      start: unused,
      getUser: async () => ({ id: "user-1", email: "a@example.com" }),
      end: unused,
    },
    cookieSecure: false,
  });
}

async function list(
  eventId: string,
  cookies: Record<string, string> = { [SESSION_COOKIE_NAME]: "x" },
) {
  return (await setUp()).inject({ url: `/events/${eventId}/photos`, cookies });
}

describe("photo list", () => {
  it("links only to photos of this event that are ready", async () => {
    const response = await list(OWNED_EVENT);
    const photos: { id: string; previewUrl: string | null }[] = response.json();

    assert.equal(response.statusCode, HTTP_STATUS.ok);
    assert.deepEqual(
      photos.map(({ id, previewUrl }) => [id, previewUrl !== null]),
      [
        [PHOTO, true],
        ["new-photo", false],
        ["broken-photo", false],
      ],
    );
    assert.ok(photos[0].previewUrl?.startsWith(`/photos/${PHOTO}/preview?`));
  });

  it("is closed to other photographers and logged-out visitors", async () => {
    assert.equal((await list(OTHER_EVENT)).statusCode, HTTP_STATUS.notFound);
    assert.equal((await list(OWNED_EVENT, {})).statusCode, HTTP_STATUS.unauthorized);
  });
});

describe("photo deletion route", () => {
  async function remove(eventId: string, photoId: string, loggedIn = true) {
    const response = await (await setUp()).inject({
      method: "DELETE",
      url: `/events/${eventId}/photos/${photoId}`,
      cookies: loggedIn ? { [SESSION_COOKIE_NAME]: "x" } : {},
    });

    return response.statusCode;
  }

  it("lets only the owner delete, and only from the right event", async () => {
    assert.equal(await remove(OWNED_EVENT, PHOTO), HTTP_STATUS.noContent);
    assert.equal(await remove(OTHER_EVENT, OTHER_PHOTO), HTTP_STATUS.notFound);
    assert.equal(await remove(OWNED_EVENT, OTHER_PHOTO), HTTP_STATUS.notFound);
    assert.equal(
      await remove(OWNED_EVENT, PHOTO, false),
      HTTP_STATUS.unauthorized,
    );
  });
});
