import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../landing/reduced-motion.ts";
import { VIDEO } from "./how-it-works.constants.ts";

interface PreviewVideoProps {
  src: string;
  poster: string;
  width: number;
  height: number;
  // What is drawn around the recording.
  frame?: "preview-card" | "phone" | "preview-venue";
}

// A silent recording of the app. It loads and plays only while on screen, and
// stays a still picture for people who prefer less motion.
export function PreviewVideo({
  src,
  poster,
  width,
  height,
  frame = "preview-card",
}: PreviewVideoProps) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = video.current;

    if (!element || prefersReducedMotion()) {
      return;
    }

    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          // If the browser refuses to play, the still picture remains.
          element.play().catch(() => {});
        } else {
          element.pause();
        }
      },
      { threshold: VIDEO.playAt },
    );
    watcher.observe(element);

    return () => watcher.disconnect();
  }, []);

  return (
    <video
      ref={video}
      className={`${frame} preview-video`}
      src={src}
      poster={poster}
      width={width}
      height={height}
      preload="none"
      muted
      loop
      playsInline
    />
  );
}
