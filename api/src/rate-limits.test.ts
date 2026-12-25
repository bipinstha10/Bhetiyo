import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildApp } from "./app.ts";
import { LOGIN_PATH, SIGNUP_PATH } from "./auth/auth.constants.ts";
import { HTTP_STATUS } from "./http.constants.ts";
import { createPhotoLinks } from "./photos/photo-links.ts";
import {
  LOGIN_LIMIT,
  RATE_LIMIT_MESSAGE,
  SEARCH_LIMIT,
  SIGNUP_LIMIT,
} from "./rate-limits.constants.ts";

const HOME = "203.0.113.1";
const ELSEWHERE = "203.0.113.2";

async function setUp() {
  const nothing = async () => null;
  const unused = async (): Promise<never> => {
    throw new Error("not used in this test");
  };
  const app = await buildApp({
    authService: { signUp: nothing, logIn: nothing },
    eventsService: {
      create: unused,
      list: unused,
      get: unused,
      update: unused,
      delete: unused,
      replaceGuestToken: unused,
      getByGuestToken: nothing,
    },
    photosService: { upload: unused, list: unused, delete: unused, getFile: unused },
    photoLinks: createPhotoLinks("test-secret"),
    searchService: { search: unused },
    healthService: { isHealthy: async () => true },
    sessionsService: { start: unused, getUser: unused, end: unused },
    cookieSecure: false,
  });

  async function post(url: string, email?: string, remoteAddress = HOME) {
    const payload = email && { email, password: "a-long-test-password" };
    const response = await app.inject({
      method: "POST",
      url,
      remoteAddress,
      ...(payload ? { payload } : {}),
    });

    return response;
  }

  return { app, post };
}

describe("rate limits", () => {
  it("limits logins per email and address", async () => {
    const { post } = await setUp();

    for (let count = 0; count < LOGIN_LIMIT.max; count += 1) {
      const response = await post(LOGIN_PATH, "a@example.com");
      assert.equal(response.statusCode, HTTP_STATUS.unauthorized);
    }

    const blocked = await post(LOGIN_PATH, " A@EXAMPLE.com");
    const otherEmail = await post(LOGIN_PATH, "b@example.com");
    const otherAddress = await post(LOGIN_PATH, "a@example.com", ELSEWHERE);

    assert.equal(blocked.statusCode, HTTP_STATUS.tooManyRequests);
    assert.equal(blocked.json().message, RATE_LIMIT_MESSAGE);
    assert.equal(otherEmail.statusCode, HTTP_STATUS.unauthorized);
    assert.equal(otherAddress.statusCode, HTTP_STATUS.unauthorized);
  });

  it("limits sign-ups per address", async () => {
    const { post } = await setUp();

    for (let count = 0; count < SIGNUP_LIMIT.max; count += 1) {
      await post(SIGNUP_PATH, `user${count}@example.com`);
    }

    const blocked = await post(SIGNUP_PATH, "one-more@example.com");
    const otherAddress = await post(
      SIGNUP_PATH,
      "one-more@example.com",
      ELSEWHERE,
    );

    assert.equal(blocked.statusCode, HTTP_STATUS.tooManyRequests);
    assert.equal(otherAddress.statusCode, HTTP_STATUS.conflict);
  });

  it("limits searches per event link and address", async () => {
    const { post } = await setUp();

    for (let count = 0; count < SEARCH_LIMIT.max; count += 1) {
      const response = await post("/guest/first/search");
      assert.equal(response.statusCode, HTTP_STATUS.notFound);
    }

    const blocked = await post("/guest/first/search");
    const otherEvent = await post("/guest/second/search");

    assert.equal(blocked.statusCode, HTTP_STATUS.tooManyRequests);
    assert.equal(otherEvent.statusCode, HTTP_STATUS.notFound);
  });

  it("does not limit other routes", async () => {
    const { app } = await setUp();

    for (let count = 0; count <= SEARCH_LIMIT.max; count += 1) {
      const response = await app.inject("/health");
      assert.equal(response.statusCode, HTTP_STATUS.ok);
    }
  });
});
