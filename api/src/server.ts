import { buildApp } from "./app.ts";
import {
  API_HOST,
  API_PORT,
  COOKIE_SECURE,
  FACE_SERVICE_URL,
  PHOTO_LINK_SECRET,
  PHOTO_STORAGE_DIR,
  REDIS,
  TRUSTED_PROXIES,
} from "./config.ts";
import { db } from "./db.ts";
import { createHealthRepository } from "./health/health.repository.ts";
import { createHealthService } from "./health/health.service.ts";
import { createAuthService } from "./auth/auth.service.ts";
import { createUsersRepository } from "./users/users.repository.ts";
import { createSessionsRepository } from "./sessions/sessions.repository.ts";
import { createSessionsService } from "./sessions/sessions.service.ts";
import { createEventsRepository } from "./events/events.repository.ts";
import { createEventsService } from "./events/events.service.ts";
import { createFacesRepository } from "./faces/faces.repository.ts";
import { createHttpFaceFinder } from "./faces/http-face-finder.ts";
import { redis } from "./redis.ts";
import { createSearchService } from "./search/search.service.ts";
import { createDiskPhotoStorage } from "./photos/disk-photo-storage.ts";
import { createPhotoLinks } from "./photos/photo-links.ts";
import { createPhotoQueue } from "./photos/photo-queue.ts";
import { createPhotosRepository } from "./photos/photos.repository.ts";
import { createPhotosService } from "./photos/photos.service.ts";

const healthService = createHealthService(createHealthRepository(db));
const authService = await createAuthService(createUsersRepository(db));
const sessionsService = createSessionsService(createSessionsRepository(db));
const photoStorage = createDiskPhotoStorage(PHOTO_STORAGE_DIR);
const eventsService = createEventsService(
  createEventsRepository(db),
  photoStorage,
);
const photosService = createPhotosService(
  createPhotosRepository(db),
  photoStorage,
  createPhotoQueue(REDIS),
);

const searchService = createSearchService(
  createHttpFaceFinder(FACE_SERVICE_URL),
  createFacesRepository(db),
);

const app = await buildApp({
  authService,
  healthService,
  sessionsService,
  cookieSecure: COOKIE_SECURE,
  eventsService,
  photosService,
  searchService,
  photoLinks: createPhotoLinks(PHOTO_LINK_SECRET),
  rateLimitRedis: redis,
  trustedProxies: TRUSTED_PROXIES,
});

try {
  await app.listen({
    port: API_PORT,
    host: API_HOST,
  });

  console.log(`Server running at http://${API_HOST}:${API_PORT}`);
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
