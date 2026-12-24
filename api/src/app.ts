import Fastify from "fastify";
import { LOGIN_PATH, SIGNUP_PATH } from "./auth/auth.constants.ts";
import {
  createLoginHandler,
  createSignupHandler,
} from "./auth/auth.handler.ts";
import {
  loginSchema,
  signupSchema,
  type Credentials,
} from "./auth/auth.schema.ts";
import type { AuthService } from "./auth/auth.service.ts";
import { HEALTH_PATH } from "./health/health.constants.ts";
import { createHealthHandler } from "./health/health.handler.ts";
import type { HealthService } from "./health/health.service.ts";

interface AppServices {
  authService: AuthService;
  healthService: HealthService;
}

export function buildApp({ authService, healthService }: AppServices) {
  const app = Fastify();

  app.get(HEALTH_PATH, createHealthHandler(healthService));

  app.post<{ Body: Credentials }>(
    SIGNUP_PATH,
    { schema: signupSchema },
    createSignupHandler(authService),
  );

  app.post<{ Body: Credentials }>(
    LOGIN_PATH,
    { schema: loginSchema },
    createLoginHandler(authService),
  );

  return app;
}
