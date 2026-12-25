import { API_PREFIX, request } from "./client.ts";

export interface EventPhoto {
  id: string;
  status: "processing" | "ready" | "failed";
  previewUrl: string | null;
}

function photosPath(eventId: string): string {
  return `/events/${encodeURIComponent(eventId)}/photos`;
}

export async function listPhotos(
  eventId: string,
  signal: AbortSignal,
): Promise<EventPhoto[]> {
  const photos = await request<EventPhoto[]>(photosPath(eventId), { signal });

  return photos.map(({ id, status, previewUrl }) => ({
    id,
    status,
    previewUrl: previewUrl && `${API_PREFIX}${previewUrl}`,
  }));
}

export async function uploadPhoto(
  eventId: string,
  file: File,
  signal: AbortSignal,
): Promise<EventPhoto> {
  const body = new FormData();
  body.append("file", file);

  const { id, status } = await request<Omit<EventPhoto, "previewUrl">>(
    photosPath(eventId),
    { method: "POST", body, signal },
  );

  return { id, status, previewUrl: null };
}

export function deletePhoto(eventId: string, photoId: string): Promise<void> {
  return request<void>(
    `${photosPath(eventId)}/${encodeURIComponent(photoId)}`,
    { method: "DELETE" },
  );
}

// Every answer has newly signed links. Keeping the old ones stops the
// browser from downloading each preview again.
export function keepPreviewUrls(
  current: EventPhoto[],
  latest: EventPhoto[],
): EventPhoto[] {
  const known = new Map(current.map((photo) => [photo.id, photo.previewUrl]));

  return latest.map((photo) => ({
    ...photo,
    previewUrl: known.get(photo.id) ?? photo.previewUrl,
  }));
}
