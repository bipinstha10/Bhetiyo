import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { hashPassword, verifyPassword } from "./password.ts";

describe("password hashing", () => {
  it("accepts the correct password", async () => {
    const password = "correct-horse-battery-staple";

    const stored = await hashPassword(password);

    assert.equal(await verifyPassword(password, stored), true);
  });

  it("rejects an incorrect password", async () => {
    const stored = await hashPassword("correct-password");

    assert.equal(await verifyPassword("wrong-password", stored), false);
  });

  it("generates different hashes for the same password", async () => {
    const password = "same-password";

    const first = await hashPassword(password);
    const second = await hashPassword(password);

    assert.notEqual(first, second);
  });
});
