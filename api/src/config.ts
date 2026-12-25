import { resolve } from "node:path";

const SECRET_MIN_LENGTH = 32;

function requiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is missing from environment variables`);
  }

  return value;
}

function requiredPort(name: string): number {
  const port = Number(requiredEnv(name));

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`${name} must be a valid port number`);
  }

  return port;
}

export const API_PORT = requiredPort("API_PORT");

// Only reachable from this machine unless a container opens it up.
export const API_HOST = process.env.API_HOST || "127.0.0.1";

// Addresses of nginx, or a name such as "uniquelocal" for private networks.
export const TRUSTED_PROXIES = process.env.TRUSTED_PROXIES || undefined;

export const POSTGRES = {
  host: requiredEnv("POSTGRES_HOST"),
  port: requiredPort("POSTGRES_PORT"),
  user: requiredEnv("POSTGRES_USER"),
  password: requiredEnv("POSTGRES_PASSWORD"),
  database: requiredEnv("POSTGRES_DB"),
};

export const REDIS = {
  host: requiredEnv("REDIS_HOST"),
  port: requiredPort("REDIS_PORT"),
};

const cookieSecure = requiredEnv("COOKIE_SECURE");

if (cookieSecure !== "true" && cookieSecure !== "false") {
  throw new Error("COOKIE_SECURE must be true or false");
}

export const COOKIE_SECURE = cookieSecure === "true";

export const PHOTO_STORAGE_DIR = resolve(requiredEnv("PHOTO_STORAGE_DIR"));

export const FACE_SERVICE_URL = requiredEnv("FACE_SERVICE_URL");

export const PHOTO_LINK_SECRET = requiredEnv("PHOTO_LINK_SECRET");

if (PHOTO_LINK_SECRET.length < SECRET_MIN_LENGTH) {
  throw new Error(
    `PHOTO_LINK_SECRET must have at least ${SECRET_MIN_LENGTH} characters`,
  );
}
