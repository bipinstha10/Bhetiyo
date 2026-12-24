import { FACE_RETENTION_DAYS } from "./faces.constants.ts";

function toDateText(date: Date): string {
  return date.toISOString().slice(0, "YYYY-MM-DD".length);
}

export function faceDeletionDate(eventDate: string): string {
  const date = new Date(`${eventDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + FACE_RETENTION_DAYS);

  return toDateText(date);
}

export function isPast(dateText: string, now: Date): boolean {
  return dateText < toDateText(now);
}
