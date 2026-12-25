import { API_PREFIX, request } from "./client.ts";

export interface GuestEvent {
  name: string;
  date: string;
}

export interface FoundPhoto {
  id: string;
  previewUrl: string;
  originalUrl: string;
}

function guestPath(guestToken: string): string {
  return `/guest/${encodeURIComponent(guestToken)}`;
}

export function getGuestEvent(
  guestToken: string,
  signal: AbortSignal,
): Promise<GuestEvent> {
  return request<GuestEvent>(guestPath(guestToken), { signal });
}

// Only call this after the guest has agreed to the face search.
export async function searchWithConsent(
  guestToken: string,
  selfie: Blob,
): Promise<FoundPhoto[]> {
  const body = new FormData();
  body.append("selfie", selfie, "selfie.jpg");

  const { photos } = await request<{ photos: FoundPhoto[] }>(
    `${guestPath(guestToken)}/search?consent=true`,
    { method: "POST", body },
  );

  return photos.map(({ id, previewUrl, originalUrl }) => ({
    id,
    previewUrl: `${API_PREFIX}${previewUrl}`,
    originalUrl: `${API_PREFIX}${originalUrl}`,
  }));
}
