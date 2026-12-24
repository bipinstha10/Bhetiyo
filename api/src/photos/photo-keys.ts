import { PHOTO_EXTENSION, PREVIEW_EXTENSION } from "./photos.constants.ts";

export function originalKey(eventId: string, photoId: string): string {
  return `${eventId}/${photoId}${PHOTO_EXTENSION}`;
}

export function previewKey(eventId: string, photoId: string): string {
  return `${eventId}/${photoId}${PREVIEW_EXTENSION}`;
}
