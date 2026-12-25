import { useEffect, type RefObject } from "react";
import { STORY } from "./how-it-works.constants.ts";

function share(part: number, whole: number): number {
  return Math.max(0, Math.min(1, part / whole));
}

// Follows the chapters as the page scrolls: brings in each step's preview, and
// tells the styles how far the next chapter has slid over each one.
export function useStory(story: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = story.current;

    if (!root) {
      return;
    }

    const chapters = [...root.querySelectorAll<HTMLElement>("[data-chapter]")];
    const starts = [
      ...root.querySelectorAll<HTMLElement>("[data-chapter-start]"),
    ];
    const steps = [...root.querySelectorAll<HTMLElement>("[data-step]")];
    let frameId = 0;

    function update() {
      frameId = 0;
      // A pinned chapter stops moving, so positions come from its start marker.
      const tops = starts.map((start) => start.getBoundingClientRect().top);

      chapters.forEach((chapter, index) => {
        const nextTop = tops[index + 1] ?? window.innerHeight;
        const covered = share(window.innerHeight - nextTop, window.innerHeight);

        chapter.style.setProperty("--covered", covered.toFixed(4));
        chapter.toggleAttribute("data-buried", nextTop < -STORY.buriedAfter);
      });

      for (const step of steps) {
        const { top } = step.getBoundingClientRect();

        if (top < window.innerHeight * STORY.showAt) {
          step.setAttribute("data-shown", "");
        }
      }
    }

    function schedule() {
      frameId ||= requestAnimationFrame(update);
    }

    // A chapter is pinned by its end, which the styles can't work out alone.
    const sizes = new ResizeObserver(() => {
      for (const chapter of chapters) {
        chapter.style.setProperty("--height", `${chapter.offsetHeight}px`);
      }

      schedule();
    });
    chapters.forEach((chapter) => sizes.observe(chapter));

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frameId);
      sizes.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [story]);
}
