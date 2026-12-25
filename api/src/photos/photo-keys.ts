import { PHOTO_EXTENSION, PREVIEW_EXTENSION } from "./photos.constants.ts";

export function eventFolder(eventId: string): string {
  return eventId;
}

export function originalKey(eventId: string, photoId: string): string {
  return `${eventFolder(eventId)}/${photoId}${PHOTO_EXTENSION}`;
}

export function previewKey(eventId: string, photoId: string): string {
  return `${eventFolder(eventId)}/${photoId}${PREVIEW_EXTENSION}`;
}
