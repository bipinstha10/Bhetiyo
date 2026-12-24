import assert from "node:assert/strict";
import { describe, it } from "node:test";
import multipart from "@fastify/multipart";
import Fastify from "fastify";
import {
  FaceServiceUnavailableError,
  UnreadableImageError,
  type Embedding,
} from "../faces/faces.interface.ts";
import { HTTP_STATUS } from "../http.constants.ts";
import { GUEST_SEARCH_PATH, MAX_FACE_DISTANCE } from "./search.constants.ts";
import { createSearchHandler, type SearchQuery } from "./search.handler.ts";
import { createSearchService } from "./search.service.ts";
import type { GuestParams } from "../events/events.schema.ts";

const EVENT = {
  id: "event-1",
  name: "Test Event",
  date: "2027-02-14",
  guestToken: "secret",
};
const FACE: Embedding = [0.6, 0.8];

function setUp(findFaces: () => Promise<Embedding[]> = async () => [FACE]) {
  const calls = { findFaces: 0, searches: [] as unknown[][] };
  const service = createSearchService(
    {
      findFaces: () => {
        calls.findFaces += 1;

        return findFaces();
      },
    },
    {
      findPhotoIds: async (...search) => {
        calls.searches.push(search);

        return ["photo-2", "photo-1"];
      },
    },
  );
  const events = {
    getByGuestToken: async (token: string) =>
      token === EVENT.guestToken ? EVENT : null,
  };
  const app = Fastify();
  app.register(multipart);
  app.post<{ Params: GuestParams; Querystring: SearchQuery }>(
    GUEST_SEARCH_PATH,
    createSearchHandler(events, service, {
      create: (photoId, size) => `${photoId}/${size}`,
    }),
  );

  async function search(path = "/guest/secret/search?consent=true") {
    const form = new FormData();
    form.append("selfie", new Blob(["selfie"]), "selfie.jpg");
    const { headers, body } = new Response(form);

    return app.inject({
      method: "POST",
      url: path,
      headers: Object.fromEntries(headers),
      payload: Buffer.from(await new Response(body).arrayBuffer()),
    });
  }

  return { calls, search };
}

describe("selfie search", () => {
  it("returns matching photos from the link's event, closest first", async () => {
    const { calls, search } = setUp();
    const response = await search();

    assert.equal(response.statusCode, HTTP_STATUS.ok);
    assert.deepEqual(response.json(), {
      photos: ["photo-2", "photo-1"].map((id) => ({
        id,
        previewUrl: `${id}/preview`,
        originalUrl: `${id}/original`,
      })),
    });
    assert.deepEqual(calls.searches, [[EVENT.id, FACE, MAX_FACE_DISTANCE]]);
  });

  it("never looks at the selfie without consent", async () => {
    const { calls, search } = setUp();

    for (const query of ["", "?consent=false", "?consent="]) {
      const response = await search(`/guest/secret/search${query}`);

      assert.equal(response.statusCode, HTTP_STATUS.forbidden);
    }

    assert.equal(calls.findFaces, 0);
  });

  it("refuses an unknown link", async () => {
    const { calls, search } = setUp();
    const response = await search("/guest/wrong/search?consent=true");

    assert.equal(response.statusCode, HTTP_STATUS.notFound);
    assert.equal(calls.findFaces, 0);
  });

  it("searches only when there is exactly one face", async () => {
    for (const faces of [[], [FACE, FACE]]) {
      const { calls, search } = setUp(async () => faces);
      const response = await search();

      assert.equal(response.statusCode, HTTP_STATUS.unprocessableContent);
      assert.equal(calls.searches.length, 0);
    }
  });

  it("explains an unreadable selfie and an unavailable service", async () => {
    const unreadable = setUp(async () => {
      throw new UnreadableImageError();
    });
    const unavailable = setUp(async () => {
      throw new FaceServiceUnavailableError();
    });

    assert.equal(
      (await unreadable.search()).statusCode,
      HTTP_STATUS.unsupportedMediaType,
    );
    assert.equal(
      (await unavailable.search()).statusCode,
      HTTP_STATUS.serviceUnavailable,
    );
  });
});
