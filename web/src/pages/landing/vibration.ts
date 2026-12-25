import { RING, VIBRATION } from "./landing.constants.ts";

function landsAt(index: number): number {
  return RING.dropAt + index * RING.dropEvery;
}

// How far the pile is shaken to the side, in pixels, by the latest photo.
export function shakeOffset(seconds: number, photoCount: number): number {
  const latest = Math.min(
    Math.floor((seconds - RING.dropAt) / RING.dropEvery),
    photoCount - 1,
  );
  const progress = (seconds - landsAt(latest)) / VIBRATION.shakeTime;

  if (latest < 0 || progress >= 1) {
    return 0;
  }

  const distance =
    latest === photoCount - 1 ? VIBRATION.lastDistance : VIBRATION.distance;

  return (
    Math.sin(progress * VIBRATION.swings * Math.PI * 2) *
    distance *
    (1 - progress)
  );
}

// Browsers refuse this until the visitor has touched the page, and iPhones
// do not offer it at all.
export function vibratePhone(isLast: boolean) {
  if ("vibrate" in navigator && navigator.userActivation?.hasBeenActive) {
    navigator.vibrate(isLast ? VIBRATION.lastPulse : VIBRATION.pulse);
  }
}
