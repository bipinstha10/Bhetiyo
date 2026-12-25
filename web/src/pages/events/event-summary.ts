import type { OwnedEvent } from "../../api/events.ts";
import { isFaceSearchOver } from "./face-retention.ts";

export type GuestAccess = "open" | "noLink" | "closed";

export interface EventsSummary {
  total: number;
  upcoming: number;
  open: number;
  next: OwnedEvent | null;
}

// The photographer's own day, in the same form as event dates.
function toDay(now: Date): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${now.getFullYear()}-${month}-${day}`;
}

export function getGuestAccess(
  event: OwnedEvent,
  now = new Date(),
): GuestAccess {
  if (isFaceSearchOver(event.date, now)) {
    return "closed";
  }

  return event.guestToken ? "open" : "noLink";
}

export function summarizeEvents(
  events: OwnedEvent[],
  now = new Date(),
): EventsSummary {
  const today = toDay(now);
  const upcoming = events
    .filter(({ date }) => date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    total: events.length,
    upcoming: upcoming.length,
    open: events.filter((event) => getGuestAccess(event, now) === "open")
      .length,
    next: upcoming[0] ?? null,
  };
}

export function searchEvents(
  events: OwnedEvent[],
  search: string,
): OwnedEvent[] {
  const wanted = search.trim().toLowerCase();

  return events.filter(({ name }) => name.toLowerCase().includes(wanted));
}
