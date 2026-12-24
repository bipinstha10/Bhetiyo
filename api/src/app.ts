import Fastify from "fastify";
import {
  LOGIN_PATH,
  LOGOUT_PATH,
  ME_PATH,
  SIGNUP_PATH,
} from "./auth/auth.constants.ts";
import {
  createLoginHandler,
  createLogoutHandler,
  createMeHandler,
  createSignupHandler,
} from "./auth/auth.handler.ts";
import { createRequireUser } from "./auth/require-user.ts";
import {
  loginSchema,
  signupSchema,
  type Credentials,
} from "./auth/auth.schema.ts";
import cookie from "@fastify/cookie";
import type { SessionsService } from "./sessions/sessions.service.ts";
import type { AuthService } from "./auth/auth.service.ts";
import { HEALTH_PATH } from "./health/health.constants.ts";
import { createHealthHandler } from "./health/health.handler.ts";
import type { HealthService } from "./health/health.service.ts";

interface AppDependencies {
  authService: AuthService;
  healthService: HealthService;
  sessionsService: SessionsService;
  cookieSecure: boolean;
}

export function buildApp({
  authService,
  healthService,
  sessionsService,
  cookieSecure,
}: AppDependencies) {
  const app = Fastify();

  const requireUser = createRequireUser(sessionsService);

  app.register(cookie);
  app.decorateRequest("user", null);

  app.get(HEALTH_PATH, createHealthHandler(healthService));

  app.post<{ Body: Credentials }>(
    SIGNUP_PATH,
    { schema: signupSchema },
    createSignupHandler(authService),
  );

  app.post<{ Body: Credentials }>(
    LOGIN_PATH,
    { schema: loginSchema },
    createLoginHandler({ authService, sessionsService, cookieSecure }),
  );

  app.get(ME_PATH, { preHandler: requireUser }, createMeHandler());

  app.post(LOGOUT_PATH, createLogoutHandler(sessionsService));

  return app;
}
