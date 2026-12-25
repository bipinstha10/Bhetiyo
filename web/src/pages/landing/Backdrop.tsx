import { PARALLAX } from "./landing.constants.ts";

export function Backdrop({ src }: { src: string }) {
  return (
    <img
      className="backdrop"
      src={src}
      alt=""
      loading="lazy"
      data-parallax={PARALLAX.backdrop}
    />
  );
}
