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
