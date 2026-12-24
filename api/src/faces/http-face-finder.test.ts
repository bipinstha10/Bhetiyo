import assert from "node:assert/strict";
import { describe, it, type TestContext } from "node:test";
import { FACE_EMBEDDING_SIZE } from "./faces.constants.ts";
import { FaceServiceUnavailableError } from "./faces.interface.ts";
import { createHttpFaceFinder } from "./http-face-finder.ts";

const IMAGE = Buffer.from("photo");
const EMBEDDING = Array.from({ length: FACE_EMBEDDING_SIZE }, () => 0.1);

const finder = createHttpFaceFinder("http://face-service.test");

function answer(t: TestContext, status: number, body: unknown) {
  t.mock.method(globalThis, "fetch", async () => Response.json(body, { status }));
}

describe("face finder", () => {
  it("returns one embedding per face", async (t) => {
    answer(t, 200, { faces: [{ embedding: EMBEDDING }] });

    assert.deepEqual(await finder.findFaces(IMAGE), [EMBEDDING]);
  });

  it("refuses embeddings of the wrong size", async (t) => {
    answer(t, 200, { faces: [{ embedding: [0.1] }] });

    await assert.rejects(finder.findFaces(IMAGE), /unexpected embedding/);
  });

  it("tells a broken service apart from a refused photo", async (t) => {
    answer(t, 503, {});
    await assert.rejects(finder.findFaces(IMAGE), FaceServiceUnavailableError);

    t.mock.restoreAll();
    answer(t, 415, {});
    await assert.rejects(
      finder.findFaces(IMAGE),
      (error) => !(error instanceof FaceServiceUnavailableError),
    );
  });

  it("reports a service that cannot be reached", async (t) => {
    t.mock.method(globalThis, "fetch", async () => {
      throw new TypeError("fetch failed");
    });

    await assert.rejects(finder.findFaces(IMAGE), FaceServiceUnavailableError);
  });
});
