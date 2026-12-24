import { resolve } from "node:path";

const apiPort = process.env.API_PORT;

if (!apiPort) {
  throw new Error("API_PORT is missing");
}

const port = Number(apiPort);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("API_PORT must be a valid port number");
}

function requiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is missing from environment variables`);
  }

  return value;
}

const postgresHost = requiredEnv("POSTGRES_HOST");
const postgresPort = Number(requiredEnv("POSTGRES_PORT"));
const postgresUser = requiredEnv("POSTGRES_USER");
const postgresPassword = requiredEnv("POSTGRES_PASSWORD");
const postgresDatabase = requiredEnv("POSTGRES_DB");

if (
  !Number.isInteger(postgresPort) ||
  postgresPort < 1 ||
  postgresPort > 65535
) {
  throw new Error("POSTGRES_PORT must be a valid port number");
}

export const API_PORT = port;

export const POSTGRES = {
  host: postgresHost,
  port: postgresPort,
  user: postgresUser,
  password: postgresPassword,
  database: postgresDatabase,
};

const cookieSecure = requiredEnv("COOKIE_SECURE");

if (cookieSecure !== "true" && cookieSecure !== "false") {
  throw new Error("COOKIE_SECURE must be true or false");
}

export const COOKIE_SECURE = cookieSecure === "true";

export const PHOTO_STORAGE_DIR = resolve(requiredEnv("PHOTO_STORAGE_DIR"));
