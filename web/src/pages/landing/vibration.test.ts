import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { RING, VIBRATION } from "./landing.constants.ts";
import { shakeOffset } from "./vibration.ts";

const PHOTOS = 9;

describe("shaking the pile", () => {
  it("is still before the first photo and once the last one has settled", () => {
    const lastLands = RING.dropAt + (PHOTOS - 1) * RING.dropEvery;

    assert.equal(shakeOffset(0, PHOTOS), 0);
    assert.equal(shakeOffset(lastLands + VIBRATION.shakeTime, PHOTOS), 0);
    assert.equal(shakeOffset(RING.openAt, PHOTOS), 0);
  });

  it("moves when a photo has landed, but never too far", () => {
    const quarterSwing = VIBRATION.shakeTime / VIBRATION.swings / 4;
    const offset = shakeOffset(RING.dropAt + quarterSwing, PHOTOS);

    assert.ok(offset > 0);
    assert.ok(offset <= VIBRATION.distance);
  });
});
