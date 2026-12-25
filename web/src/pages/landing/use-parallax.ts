import { useEffect, type RefObject } from "react";
import { prefersReducedMotion } from "./reduced-motion.ts";

function shift(element: HTMLElement) {
  const frame = element.parentElement!;
  const { top, height } = frame.getBoundingClientRect();
  const fromCenter = top + height / 2 - window.innerHeight / 2;
  const wanted = -fromCenter * Number(element.dataset.parallax);

  // A photo that fills its frame must never move far enough to show a gap.
  const spare = (element.offsetHeight - height) / 2;
  const offset =
    spare > 0 ? Math.max(-spare, Math.min(spare, wanted)) : wanted;

  element.style.translate = `0 ${offset.toFixed(1)}px`;
}

// Moves every element inside the container that has a data-parallax speed.
export function useParallax(container: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!container.current || prefersReducedMotion()) {
      return;
    }

    const elements = [
      ...container.current.querySelectorAll<HTMLElement>("[data-parallax]"),
    ];
    let frameId = 0;

    function update() {
      frameId = 0;
      elements.forEach(shift);
    }

    function schedule() {
      frameId ||= requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [container]);
}
