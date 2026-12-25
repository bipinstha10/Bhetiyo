import { FACE_RETENTION_DAYS } from "./events.constants.ts";

export function isFaceSearchOver(eventDate: string, now = new Date()): boolean {
  const lastDay = new Date(`${eventDate}T00:00:00Z`);
  lastDay.setUTCDate(lastDay.getUTCDate() + FACE_RETENTION_DAYS);

  return lastDay.toISOString().slice(0, 10) < now.toISOString().slice(0, 10);
}
