import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { logIn, logOut, signUp } from "./auth.ts";
import { toMessage } from "./client.ts";

const CREDENTIALS = { email: "a@example.com", password: "a long password" };

describe("auth API", () => {
  it("logs in straight after signing up", async (t) => {
    const paths: unknown[] = [];
    t.mock.method(globalThis, "fetch", async (path: unknown) => {
      paths.push(path);

      return Response.json({ id: "1", email: CREDENTIALS.email });
    });

    await signUp(CREDENTIALS);

    assert.deepEqual(paths, ["/api/auth/signup", "/api/auth/login"]);
  });

  it("shows why a login was refused", async (t) => {
    t.mock.method(globalThis, "fetch", async () =>
      Response.json({ message: "Invalid email or password" }, { status: 401 }),
    );

    await assert.rejects(logIn(CREDENTIALS), (error) => {
      assert.equal(toMessage(error), "Invalid email or password");

      return true;
    });
  });

  it("accepts the empty answer to a logout", async (t) => {
    t.mock.method(
      globalThis,
      "fetch",
      async () => new Response(null, { status: 204 }),
    );

    await assert.doesNotReject(logOut());
  });
});
