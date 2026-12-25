export const EVENT_PHOTOS_PATH = "/events/:eventId/photos";
export const EVENT_PHOTO_PATH = "/events/:eventId/photos/:photoId";
export const PHOTO_FILE_PATH = "/photos/:photoId/:size";

export const PHOTO_SIZES = ["preview", "original"] as const;
export const PHOTO_CONTENT_TYPE = "image/jpeg";

export const PHOTO_LINK_LIFETIME_SECONDS = 60 * 60;
export const PHOTO_SIGNATURE_MAX_LENGTH = 64;

export const PHOTO_MAX_BYTES = 25 * 1024 * 1024;
export const PHOTO_EXTENSION = ".jpg";
export const PREVIEW_EXTENSION = ".preview.jpg";

export const PREVIEW_MAX_PIXELS = 1600;
export const PREVIEW_QUALITY = 80;

export const PHOTO_STATUSES = ["processing", "ready", "failed"] as const;

export const PHOTO_QUEUE_NAME = "photos";
export const PHOTO_JOB_NAME = "process-photo";
export const PHOTO_JOB_ATTEMPTS = 3;
export const PHOTO_JOB_RETRY_DELAY_MS = 2000;
export const PHOTO_WORKER_CONCURRENCY = 2;
export const PHOTO_REQUEUE_INTERVAL_MS = 5 * 60 * 1000;

export const PHOTO_MESSAGE = {
  missing: "Choose a photo to upload",
  notJpeg: "Only JPEG photos are supported",
  duplicate: "This photo is already in the event",
  linkExpired: "This photo link has expired. Search again to get a new one",
  notFound: "This photo is no longer available",
} as const;

export const JPEG_MARKER = {
  prefix: 0xff,
  startOfImage: 0xd8,
  startOfScan: 0xda,
  firstFrame: 0xc0,
  lastFrame: 0xcf,
} as const;

// These sit inside the frame marker range but do not describe an image.
export const JPEG_NON_FRAME_MARKERS: readonly number[] = [0xc4, 0xc8, 0xcc];
