const MINUTE_MS = 60 * 1000;

export const RATE_LIMIT_KEY_PREFIX = "rate-limit-";

export const RATE_LIMIT_MESSAGE =
  "Too many attempts. Wait a few minutes and try again";

// Guests on the venue's Wi-Fi share one address, so this covers about 200 people.
export const SEARCH_LIMIT = { max: 100, timeWindow: 10 * MINUTE_MS };
export const LOGIN_LIMIT = { max: 10, timeWindow: 15 * MINUTE_MS };
export const SIGNUP_LIMIT = { max: 10, timeWindow: 60 * MINUTE_MS };
