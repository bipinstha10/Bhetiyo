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
import { EVENT_PATH, EVENTS_PATH } from "./events/events.constants.ts";
import {
  createCreateEventHandler,
  createGetEventHandler,
  createListEventsHandler,
} from "./events/events.handler.ts";
import { handleError } from "./error-handler.ts";
import type { EventDetails } from "./events/events.interface.ts";
import {
  createEventSchema,
  eventParamsSchema,
  type EventParams,
} from "./events/events.schema.ts";
import type { EventsService } from "./events/events.service.ts";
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
  eventsService: EventsService;
}

export function buildApp({
  authService,
  healthService,
  sessionsService,
  cookieSecure,
  eventsService,
}: AppDependencies) {
  const app = Fastify();

  const requireUser = createRequireUser(sessionsService);

  app.register(cookie);
  app.decorateRequest("user", null);
  app.setErrorHandler(handleError);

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

  app.post<{ Body: EventDetails }>(
    EVENTS_PATH,
    { schema: createEventSchema, preHandler: requireUser },
    createCreateEventHandler(eventsService),
  );

  app.get(
    EVENTS_PATH,
    { preHandler: requireUser },
    createListEventsHandler(eventsService),
  );

  app.get<{ Params: EventParams }>(
    EVENT_PATH,
    { schema: eventParamsSchema, preHandler: requireUser },
    createGetEventHandler(eventsService),
  );

  return app;
}
