export const HEALTH_PATH = "/health";

export const HTTP_STATUS = {
  ok: 200,
  serviceUnavailable: 503,
} as const;

export const HEALTH_STATUS = {
  ok: "ok",
  unavailable: "unavailable",
} as const;
