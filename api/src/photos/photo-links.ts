import { createHmac, timingSafeEqual } from "node:crypto";
import {
  PHOTO_FILE_PATH,
  PHOTO_LINK_LIFETIME_SECONDS,
} from "./photos.constants.ts";
import type { PhotoSize } from "./photos.interface.ts";

export interface SignedPhoto {
  photoId: string;
  size: PhotoSize;
  expires: number;
  signature: string;
}

const MILLISECONDS_PER_SECOND = 1000;

export function createPhotoLinks(
  secret: string,
  now: () => number = Date.now,
) {
  function currentSeconds(): number {
    return Math.floor(now() / MILLISECONDS_PER_SECOND);
  }

  function sign(photoId: string, size: PhotoSize, expires: number): string {
    return createHmac("sha256", secret)
      .update(`${photoId}:${size}:${expires}`)
      .digest("base64url");
  }

  return {
    create(photoId: string, size: PhotoSize): string {
      const expires = currentSeconds() + PHOTO_LINK_LIFETIME_SECONDS;
      const path = PHOTO_FILE_PATH.replace(":photoId", photoId).replace(
        ":size",
        size,
      );

      return `${path}?expires=${expires}&signature=${sign(photoId, size, expires)}`;
    },

    secondsLeft({ photoId, size, expires, signature }: SignedPhoto): number {
      const expected = Buffer.from(sign(photoId, size, expires));
      const received = Buffer.from(signature);
      const genuine =
        expected.length === received.length &&
        timingSafeEqual(expected, received);

      return genuine ? Math.max(0, expires - currentSeconds()) : 0;
    },
  };
}

export type PhotoLinks = ReturnType<typeof createPhotoLinks>;
