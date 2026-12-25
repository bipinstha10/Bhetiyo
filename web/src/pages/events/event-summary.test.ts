import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { OwnedEvent } from "../../api/events.ts";
import {
  getGuestAccess,
  searchEvents,
  summarizeEvents,
} from "./event-summary.ts";

const NOW = new Date(2026, 5, 15, 12);

function makeEvent(
  name: string,
  date: string,
  guestToken: string | null = null,
): OwnedEvent {
  return { id: name, name, date, guestToken };
}

describe("event summary", () => {
  const events = [
    makeEvent("Later", "2026-07-20"),
    makeEvent("Today", "2026-06-15", "a"),
    makeEvent("Recent", "2026-06-01", "b"),
    makeEvent("Old", "2026-01-01", "c"),
  ];

  it("counts events and picks the soonest one", () => {
    const summary = summarizeEvents(events, NOW);

    assert.equal(summary.total, 4);
    assert.equal(summary.upcoming, 2);
    assert.equal(summary.open, 2);
    assert.equal(summary.next?.name, "Today");
  });

  it("has no next event when all are past", () => {
    assert.equal(summarizeEvents(events.slice(2), NOW).next, null);
  });

  it("tells whether guests can search", () => {
    assert.deepEqual(
      events.map((event) => getGuestAccess(event, NOW)),
      ["noLink", "open", "open", "closed"],
    );
  });

  it("searches names without regard to case or outer spaces", () => {
    assert.deepEqual(
      searchEvents(events, " LATE ").map(({ name }) => name),
      ["Later"],
    );
    assert.equal(searchEvents(events, "").length, 4);
  });
});
