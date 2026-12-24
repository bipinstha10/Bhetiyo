import Fastify from "fastify";
import { HEALTH_PATH } from "./health/health.constants.ts";
import { createHealthHandler } from "./health/health.handler.ts";
import type { HealthService } from "./health/health.service.ts";

interface AppServices {
  healthService: HealthService;
}

export function buildApp({ healthService }: AppServices) {
  const app = Fastify();

  app.get(HEALTH_PATH, createHealthHandler(healthService));

  return app;
}
