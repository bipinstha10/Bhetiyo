import { createHash } from "node:crypto";
import type { RateLimitOptions, RateLimitPluginOptions } from "@fastify/rate-limit";
import type { FastifyRequest } from "fastify";
import type { Redis } from "ioredis";
import type { Credentials } from "./auth/auth.schema.ts";
import { normalizeEmail } from "./auth/normalize-email.ts";
import type { GuestParams } from "./events/events.schema.ts";
import { HTTP_STATUS } from "./http.constants.ts";
import {
  LOGIN_LIMIT,
  RATE_LIMIT_KEY_PREFIX,
  RATE_LIMIT_MESSAGE,
  SEARCH_LIMIT,
  SIGNUP_LIMIT,
} from "./rate-limits.constants.ts";

// Hashed so that emails, addresses and guest links are not readable in Redis.
function createKey(...parts: string[]): string {
  return createHash("sha256").update(JSON.stringify(parts)).digest("base64url");
}

export function createRateLimitOptions(redis?: Redis): RateLimitPluginOptions {
  return {
    global: false,
    redis,
    nameSpace: RATE_LIMIT_KEY_PREFIX,
    // If Redis is down, people can still log in and search.
    skipOnError: true,
    keyGenerator: (request) => createKey(request.ip),
    errorResponseBuilder: () =>
      Object.assign(new Error(RATE_LIMIT_MESSAGE), {
        statusCode: HTTP_STATUS.tooManyRequests,
      }),
  };
}

export const signupRateLimit: RateLimitOptions = SIGNUP_LIMIT;

export const loginRateLimit: RateLimitOptions = {
  ...LOGIN_LIMIT,
  // The email is only known once the body has been read.
  hook: "preHandler",
  keyGenerator: (request) => {
    const { email } = (request as FastifyRequest<{ Body: Credentials }>).body;

    return createKey(request.ip, normalizeEmail(email));
  },
};

export const searchRateLimit: RateLimitOptions = {
  ...SEARCH_LIMIT,
  keyGenerator: (request) => {
    const { guestToken } = (request as FastifyRequest<{ Params: GuestParams }>)
      .params;

    return createKey(request.ip, guestToken);
  },
};
