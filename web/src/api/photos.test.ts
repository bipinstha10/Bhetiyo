import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { keepPreviewUrls, listPhotos } from "./photos.ts";

describe("photos API", () => {
  it("makes preview links usable from the page", async (t) => {
    t.mock.method(globalThis, "fetch", async () =>
      Response.json([
        { id: "1", status: "ready", previewUrl: "/photos/1/preview" },
        { id: "2", status: "processing", previewUrl: null },
      ]),
    );

    const photos = await listPhotos("x", new AbortController().signal);

    assert.deepEqual(
      photos.map((photo) => photo.previewUrl),
      ["/api/photos/1/preview", null],
    );
  });

  it("keeps known preview links and accepts new ones", () => {
    const merged = keepPreviewUrls(
      [
        { id: "1", status: "ready", previewUrl: "old" },
        { id: "2", status: "processing", previewUrl: null },
      ],
      [
        { id: "2", status: "ready", previewUrl: "new" },
        { id: "1", status: "ready", previewUrl: "other" },
      ],
    );

    assert.deepEqual(
      merged.map((photo) => photo.previewUrl),
      ["new", "old"],
    );
  });
});
