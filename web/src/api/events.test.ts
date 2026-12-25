import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createEvent, replaceGuestLink } from "./events.ts";

describe("events API", () => {
  it("sends only the name and date of a new event", async (t) => {
    const fetchMock = t.mock.method(globalThis, "fetch", async () =>
      Response.json({ id: "1" }, { status: 201 }),
    );

    await createEvent({ name: "Wedding", date: "2026-12-25" });

    const [path, options] = fetchMock.mock.calls[0].arguments as unknown as [
      string,
      RequestInit,
    ];
    assert.equal(path, "/api/events");
    assert.equal(options.method, "POST");
    assert.deepEqual(JSON.parse(String(options.body)), {
      name: "Wedding",
      date: "2026-12-25",
    });
  });

  it("returns the new guest token of an event", async (t) => {
    const fetchMock = t.mock.method(globalThis, "fetch", async () =>
      Response.json({ guestToken: "secret" }, { status: 201 }),
    );

    assert.equal(await replaceGuestLink("a/b"), "secret");

    const [path, options] = fetchMock.mock.calls[0].arguments as unknown as [
      string,
      RequestInit,
    ];
    assert.equal(path, "/api/events/a%2Fb/guest-link");
    assert.equal(options.method, "POST");
  });
});
