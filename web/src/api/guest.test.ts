import assert from "node:assert/strict";
import { describe, it, type TestContext } from "node:test";
import { TEXT } from "../text.ts";
import { toMessage } from "./client.ts";
import { getGuestEvent, searchWithConsent } from "./guest.ts";

const SELFIE = new Blob(["selfie"]);

function answer(t: TestContext, status: number, body: unknown) {
  return t.mock.method(globalThis, "fetch", async () =>
    Response.json(body, { status }),
  );
}

describe("guest API", () => {
  it("sends consent and makes photo links usable from the page", async (t) => {
    const fetchMock = answer(t, 200, {
      photos: [{ id: "1", previewUrl: "/photos/1/a", originalUrl: "/photos/1/b" }],
    });

    const photos = await searchWithConsent("a/b", SELFIE);

    assert.equal(
      (fetchMock.mock.calls[0].arguments as unknown[])[0],
      "/api/guest/a%2Fb/search?consent=true",
    );
    assert.deepEqual(photos, [
      { id: "1", previewUrl: "/api/photos/1/a", originalUrl: "/api/photos/1/b" },
    ]);
  });

  it("shows messages meant for people, but not technical ones", async (t) => {
    const { signal } = new AbortController();

    answer(t, 404, { message: "This link does not work" });
    await assert.rejects(getGuestEvent("x", signal), (error) => {
      assert.equal(toMessage(error), "This link does not work");

      return true;
    });

    t.mock.restoreAll();
    answer(t, 400, { message: "params/eventId must match format" });
    await assert.rejects(getGuestEvent("x", signal), (error) => {
      assert.equal(toMessage(error), TEXT.somethingWrong);

      return true;
    });
  });
});
