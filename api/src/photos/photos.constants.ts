export const EVENT_PHOTOS_PATH = "/events/:eventId/photos";

export const PHOTO_MAX_BYTES = 25 * 1024 * 1024;
export const PHOTO_EXTENSION = ".jpg";

export const PHOTO_MESSAGE = {
  missing: "Choose a photo to upload",
  notJpeg: "Only JPEG photos are supported",
  duplicate: "This photo is already in the event",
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
