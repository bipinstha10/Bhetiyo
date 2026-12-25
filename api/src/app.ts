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
import multipart from "@fastify/multipart";
import rateLimit from "@fastify/rate-limit";
import type { Redis } from "ioredis";
import {
  createRateLimitOptions,
  loginRateLimit,
  searchRateLimit,
  signupRateLimit,
} from "./rate-limits.ts";
import {
  EVENT_GUEST_LINK_PATH,
  EVENT_PATH,
  EVENTS_PATH,
  GUEST_EVENT_PATH,
} from "./events/events.constants.ts";
import {
  createCreateEventHandler,
  createDeleteEventHandler,
  createGetEventHandler,
  createGetGuestEventHandler,
  createListEventsHandler,
  createReplaceGuestLinkHandler,
  createUpdateEventHandler,
} from "./events/events.handler.ts";
import { handleError } from "./error-handler.ts";
import type { EventDetails } from "./events/events.interface.ts";
import {
  createEventSchema,
  eventParamsSchema,
  guestParamsSchema,
  updateEventSchema,
  type EventParams,
  type GuestParams,
} from "./events/events.schema.ts";
import type { EventsService } from "./events/events.service.ts";
import { createRequireOwnedEvent } from "./events/require-owned-event.ts";
import type { PhotoLinks } from "./photos/photo-links.ts";
import {
  EVENT_PHOTO_PATH,
  EVENT_PHOTOS_PATH,
  PHOTO_FILE_PATH,
  PHOTO_MAX_BYTES,
} from "./photos/photos.constants.ts";
import {
  createDeletePhotoHandler,
  createGetPhotoFileHandler,
  createListPhotosHandler,
  createUploadPhotoHandler,
} from "./photos/photos.handler.ts";
import {
  eventPhotoSchema,
  photoFileSchema,
  type EventPhotoParams,
  type PhotoFileParams,
  type PhotoFileQuery,
} from "./photos/photos.schema.ts";
import type { PhotosService } from "./photos/photos.service.ts";
import type { SessionsService } from "./sessions/sessions.service.ts";
import type { AuthService } from "./auth/auth.service.ts";
import { GUEST_SEARCH_PATH } from "./search/search.constants.ts";
import { createSearchHandler, type SearchQuery } from "./search/search.handler.ts";
import type { SearchService } from "./search/search.service.ts";
import { HEALTH_PATH } from "./health/health.constants.ts";
import { createHealthHandler } from "./health/health.handler.ts";
import type { HealthService } from "./health/health.service.ts";

interface AppDependencies {
  authService: AuthService;
  healthService: HealthService;
  sessionsService: SessionsService;
  cookieSecure: boolean;
  eventsService: EventsService;
  photosService: PhotosService;
  searchService: SearchService;
  photoLinks: PhotoLinks;
  rateLimitRedis?: Redis;
  trustedProxies?: string;
}

export async function buildApp({
  authService,
  healthService,
  sessionsService,
  cookieSecure,
  eventsService,
  photosService,
  searchService,
  photoLinks,
  rateLimitRedis,
  trustedProxies,
}: AppDependencies) {
  // Rate limits need the visitor's address, not the address of nginx.
  const app = Fastify({ trustProxy: trustedProxies ?? false });

  const requireUser = createRequireUser(sessionsService);
  const requireOwnedEvent = createRequireOwnedEvent(eventsService);

  app.register(cookie);
  app.register(multipart, { limits: { fileSize: PHOTO_MAX_BYTES, files: 1 } });
  app.decorateRequest("user", null);
  app.setErrorHandler(handleError);

  // Must finish loading first, or the routes below would have no limits.
  await app.register(rateLimit, createRateLimitOptions(rateLimitRedis));

  app.get(HEALTH_PATH, createHealthHandler(healthService));

  app.post<{ Body: Credentials }>(
    SIGNUP_PATH,
    { schema: signupSchema, config: { rateLimit: signupRateLimit } },
    createSignupHandler(authService),
  );

  app.post<{ Body: Credentials }>(
    LOGIN_PATH,
    { schema: loginSchema, config: { rateLimit: loginRateLimit } },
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

  app.put<{ Params: EventParams; Body: EventDetails }>(
    EVENT_PATH,
    { schema: updateEventSchema, preHandler: requireUser },
    createUpdateEventHandler(eventsService),
  );

  app.delete<{ Params: EventParams }>(
    EVENT_PATH,
    { schema: eventParamsSchema, preHandler: requireUser },
    createDeleteEventHandler(eventsService),
  );

  app.get<{ Params: EventParams }>(
    EVENT_PHOTOS_PATH,
    { schema: eventParamsSchema, preHandler: [requireUser, requireOwnedEvent] },
    createListPhotosHandler(photosService, photoLinks),
  );

  app.post<{ Params: EventParams }>(
    EVENT_PHOTOS_PATH,
    { schema: eventParamsSchema, preHandler: [requireUser, requireOwnedEvent] },
    createUploadPhotoHandler(photosService),
  );

  app.delete<{ Params: EventPhotoParams }>(
    EVENT_PHOTO_PATH,
    { schema: eventPhotoSchema, preHandler: [requireUser, requireOwnedEvent] },
    createDeletePhotoHandler(photosService),
  );

  app.post<{ Params: EventParams }>(
    EVENT_GUEST_LINK_PATH,
    { schema: eventParamsSchema, preHandler: requireUser },
    createReplaceGuestLinkHandler(eventsService),
  );

  app.get<{ Params: GuestParams }>(
    GUEST_EVENT_PATH,
    { schema: guestParamsSchema },
    createGetGuestEventHandler(eventsService),
  );

  app.post<{ Params: GuestParams; Querystring: SearchQuery }>(
    GUEST_SEARCH_PATH,
    { schema: guestParamsSchema, config: { rateLimit: searchRateLimit } },
    createSearchHandler(eventsService, searchService, photoLinks),
  );

  app.get<{ Params: PhotoFileParams; Querystring: PhotoFileQuery }>(
    PHOTO_FILE_PATH,
    { schema: photoFileSchema },
    createGetPhotoFileHandler(photosService, photoLinks),
  );

  return app;
}
