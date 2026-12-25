import { useEffect, useState, type RefObject } from "react";
import { RING } from "./landing.constants.ts";
import { markOpeningPlayed, shouldPlayOpening } from "./opening.ts";
import { prefersReducedMotion } from "./reduced-motion.ts";
import { createShutterSound } from "./shutter-sound.ts";
import { shakeOffset, vibratePhone } from "./vibration.ts";

const FULL_TURN = Math.PI * 2;
const LONGEST_STEP = 0.05;

function landsAt(index: number): number {
  return RING.dropAt + index * RING.dropEvery;
}

function clamp(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function easeOut(progress: number): number {
  return 1 - (1 - progress) ** 3;
}

async function loadPhotos(photos: HTMLImageElement[]) {
  const giveUp = new Promise((resolve) =>
    setTimeout(resolve, RING.longestWait * 1000),
  );
  const loaded = Promise.allSettled(photos.map((photo) => photo.decode()));
  await Promise.race([loaded, giveUp]);
}

// Goes slightly past the end before settling, like a card thrown on a table.
function overshoot(progress: number): number {
  const back = progress - 1;

  return 1 + 2.1 * back ** 3 + 1.1 * back ** 2;
}

// Piles up the photos, opens the pile into a ring, then keeps the ring turning.
// Each photo lands with a camera click, if the browser allows sound.
// On the way back from another page, the ring is already open and turning.
// Returns true once the pile starts to open.
export function usePhotoRing(ring: RefObject<HTMLElement | null>): boolean {
  const [plays] = useState(() => !prefersReducedMotion() && shouldPlayOpening());
  const [open, setOpen] = useState(!plays);

  useEffect(() => {
    const element = ring.current;

    if (!element) {
      return;
    }

    const cards = [...element.children] as HTMLImageElement[];
    const still = prefersReducedMotion();
    const shutter = plays ? createShutterSound() : null;
    let radiusX = 0;
    let radiusY = 0;
    let frameId = 0;
    let previous: number | null = null;
    let elapsed = plays ? 0 : RING.openAt + RING.openTime;
    let landed = plays ? 0 : cards.length;
    let scrolled = window.scrollY;
    let pushSpeed = 0;
    let pushedTurn = 0;
    let touchY: number | null = null;
    let started = !plays;
    let opened = !plays;

    // The opening covers the screen and stops scrolling, so it must be in view.
    // Browsers would otherwise return to where the visitor was before a refresh.
    const previousRestoration = history.scrollRestoration;

    if (plays) {
      history.scrollRestoration = "manual";
      window.scrollTo({ top: 0, behavior: "instant" });
      scrolled = 0;
    }

    // Waits for the photos and the sound, so that no photo lands empty or
    // without its click. If the browser blocks sound, the opening is silent.
    if (plays) {
      void Promise.all([loadPhotos(cards), shutter?.ready()]).then(() => {
        started = true;
      });
    }

    function measure() {
      const { clientWidth, clientHeight } = element!;
      const size =
        clientWidth < RING.narrowBelow ? RING.narrow : RING.wide;
      radiusX = Math.min(clientWidth * size.x, size.maxX);
      radiusY = clientHeight * size.y;
    }

    function draw(seconds: number) {
      const opening = clamp((seconds - RING.openAt) / RING.openTime);
      const spread = opening === 0 ? 0 : overshoot(opening);
      const turn =
        (easeOut(opening) - 1) * RING.openTurn +
        Math.max(0, seconds - RING.openAt) * RING.turnPerSecond +
        scrolled * RING.turnPerPixel -
        pushedTurn;

      const shake = shakeOffset(seconds, cards.length);
      element!.style.translate = `${shake.toFixed(1)}px 0`;

      cards.forEach((card, index) => {
        const dropped = easeOut(
          clamp((seconds - landsAt(index)) / RING.dropTime),
        );
        const angle = (index / cards.length) * FULL_TURN + turn;
        const x = Math.cos(angle) * radiusX * spread;
        const y = Math.sin(angle) * radiusY * spread;
        const tilt = RING.tilts[index % RING.tilts.length] ?? 0;

        card.style.opacity = String(dropped);
        card.style.transform =
          `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) ` +
          `rotate(${tilt * (2 - spread)}deg) scale(${1.25 - dropped * 0.25})`;
      });
    }

    function tick(now: number) {
      // A paused tab must not make the animation jump ahead.
      const step = Math.min((now - (previous ?? now)) / 1000, LONGEST_STEP);
      previous = now;
      elapsed += started ? step : 0;
      const behind = window.scrollY - scrolled;
      const catchUp =
        behind < 0 ? RING.scrollCatchUpBack : RING.scrollCatchUp;
      scrolled += behind * Math.min(1, step * catchUp);
      pushSpeed -=
        (pushedTurn * RING.springPull + pushSpeed * RING.springDrag) * step;
      pushedTurn += pushSpeed * step;
      draw(elapsed);

      if (landed < cards.length && elapsed >= landsAt(landed)) {
        landed += 1;
        shutter?.click(landed === cards.length);
        vibratePhone(landed === cards.length);
      }

      if (!opened && elapsed >= RING.openAt) {
        opened = true;
        markOpeningPlayed();
        setOpen(true);
      }

      frameId = requestAnimationFrame(tick);
    }

    // The page cannot scroll any further up, so the ring takes the movement.
    function pushBack(pixels: number) {
      if (window.scrollY > 0 || pixels <= 0 || elapsed < RING.openAt) {
        return;
      }

      const give = clamp(1 - pushedTurn / RING.pushLimit);
      pushSpeed += pixels * RING.pushPerPixel * give ** 2;
    }

    function handleWheel(event: WheelEvent) {
      const inLines = event.deltaMode === WheelEvent.DOM_DELTA_LINE;

      // With Ctrl held, the wheel zooms the page.
      if (!event.ctrlKey) {
        pushBack(-event.deltaY * (inLines ? RING.wheelLinePixels : 1));
      }
    }

    function handleTouchStart(event: TouchEvent) {
      touchY = event.touches[0]?.clientY ?? null;
    }

    function handleTouchMove(event: TouchEvent) {
      const y = event.touches[0]?.clientY ?? null;

      if (y !== null && touchY !== null) {
        pushBack(y - touchY);
      }

      touchY = y;
    }

    function drawStill() {
      measure();
      scrolled = 0;
      draw(RING.openAt + RING.openTime);
    }

    const handleResize = still ? drawStill : measure;
    handleResize();
    draw(elapsed);
    window.addEventListener("resize", handleResize);

    // Nothing moves while the ring is off the screen.
    const watcher = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frameId);

      if (entry?.isIntersecting) {
        previous = null;
        frameId = requestAnimationFrame(tick);
      }
    });

    if (!still) {
      watcher.observe(element);
      window.addEventListener("wheel", handleWheel, { passive: true });
      window.addEventListener("touchstart", handleTouchStart, { passive: true });
      window.addEventListener("touchmove", handleTouchMove, { passive: true });
    }

    return () => {
      history.scrollRestoration = previousRestoration;
      shutter?.close();
      watcher.disconnect();
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, [ring, plays]);

  return open;
}
