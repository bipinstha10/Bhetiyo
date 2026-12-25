import assert from "node:assert/strict";
import { it } from "node:test";
import { isFaceSearchOver } from "./face-retention.ts";

it("ends the face search after the 30th day", () => {
  assert.equal(
    isFaceSearchOver("2026-12-25", new Date("2027-01-24T23:59:00Z")),
    false,
  );
  assert.equal(
    isFaceSearchOver("2026-12-25", new Date("2027-01-25T00:00:00Z")),
    true,
  );
});
