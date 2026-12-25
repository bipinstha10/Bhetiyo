import assert from "node:assert/strict";
import { it } from "node:test";
import { buildApp } from "./app.ts";
import { SIGNUP_PATH } from "./auth/auth.constants.ts";
import { HTTP_MESSAGE, HTTP_STATUS } from "./http.constants.ts";
import { createPhotoLinks } from "./photos/photo-links.ts";

const SECRET = "secret-query-value";

function buildFailingApp(trustedProxies?: string) {
  const fail = async (): Promise<never> => {
    throw new Error(`Failed query: ${SECRET}`, {
      cause: new Error("database unavailable"),
    });
  };

  return buildApp({
    authService: { signUp: fail, logIn: fail },
    eventsService: {
      create: fail,
      list: fail,
      get: fail,
      update: fail,
      delete: fail,
      replaceGuestToken: fail,
      getByGuestToken: fail,
    },
    photosService: { upload: fail, list: fail, delete: fail, getFile: fail },
    photoLinks: createPhotoLinks("test-secret"),
    searchService: { search: fail },
    healthService: { isHealthy: fail },
    sessionsService: { start: fail, getUser: fail, end: fail },
    cookieSecure: false,
    trustedProxies,
  });
}

it("hides internal error details from the client", async (t) => {
  const log = t.mock.method(console, "error", () => {});

  const response = await (await buildFailingApp()).inject({
    method: "POST",
    url: SIGNUP_PATH,
    payload: { email: "test@example.com", password: "a-long-test-password" },
  });

  assert.equal(response.statusCode, HTTP_STATUS.internalServerError);
  assert.deepEqual(response.json(), {
    message: HTTP_MESSAGE.internalServerError,
  });
  assert.equal(log.mock.callCount(), 1);
  assert.ok(!String(log.mock.calls[0].arguments).includes(SECRET));
});

it("still explains invalid input", async () => {
  const response = await (await buildFailingApp()).inject({
    method: "POST",
    url: SIGNUP_PATH,
    payload: { email: "test@example.com", password: "short" },
  });

  assert.equal(response.statusCode, HTTP_STATUS.badRequest);
  assert.match(response.json().message, /password/);
});

it("believes a forwarded address only from a trusted proxy", async () => {
  async function seenAddress(trustedProxies?: string) {
    const app = await buildFailingApp(trustedProxies);
    app.get("/address", async (request) => request.ip);

    const response = await app.inject({
      url: "/address",
      remoteAddress: "172.18.0.5",
      headers: { "x-forwarded-for": "198.51.100.1, 203.0.113.7" },
    });

    return response.body;
  }

  assert.equal(await seenAddress(), "172.18.0.5");
  assert.equal(await seenAddress("uniquelocal"), "203.0.113.7");
  assert.equal(await seenAddress("10.0.0.0/8"), "172.18.0.5");
});
