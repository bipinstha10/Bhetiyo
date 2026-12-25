import { request } from "./client.ts";

export interface EventDetails {
  name: string;
  date: string;
}

export interface OwnedEvent extends EventDetails {
  id: string;
  guestToken: string | null;
}

export function listEvents(signal: AbortSignal): Promise<OwnedEvent[]> {
  return request<OwnedEvent[]>("/events", { signal });
}

export function getEvent(
  eventId: string,
  signal: AbortSignal,
): Promise<OwnedEvent> {
  return request<OwnedEvent>(`/events/${encodeURIComponent(eventId)}`, {
    signal,
  });
}

export function createEvent({ name, date }: EventDetails): Promise<OwnedEvent> {
  return request<OwnedEvent>("/events", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name, date }),
  });
}

export function deleteEvent(eventId: string): Promise<void> {
  return request<void>(`/events/${encodeURIComponent(eventId)}`, {
    method: "DELETE",
  });
}

// Any earlier link to this event stops working.
export async function replaceGuestLink(eventId: string): Promise<string> {
  const { guestToken } = await request<{ guestToken: string }>(
    `/events/${encodeURIComponent(eventId)}/guest-link`,
    { method: "POST" },
  );

  return guestToken;
}
