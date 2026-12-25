// Free stock photos from https://www.pexels.com/photo/<number>/
// A mix of events, and none of them shows a clearly recognisable face.
import birthday from "./photos/ring/birthday.webp"; // 33759172
import concert from "./photos/ring/concert.webp"; // 8065844
import conference from "./photos/ring/conference.webp"; // 39570524
import crowd from "./photos/ring/crowd.webp"; // 1486628
import dinner from "./photos/ring/dinner.webp"; // 30539610
import graduation from "./photos/ring/graduation.webp"; // 1205651
import speaker from "./photos/ring/speaker.webp"; // 31129059
import stage from "./photos/ring/stage.webp"; // 12074280
import toasting from "./photos/ring/toast.webp"; // 8485687

export { default as camera } from "./photos/camera.webp"; // 1080456
export { default as tables } from "./photos/tables.webp"; // 37958130
export { default as phone } from "./photos/phone.webp"; // 17853118
export { default as audience } from "./photos/audience.webp"; // 11329860
export { default as toast } from "./photos/toast.webp"; // 3171837

// In the order they land on the pile, and then clockwise around the ring.
export const RING_PHOTOS = [
  concert,
  graduation,
  dinner,
  crowd,
  birthday,
  conference,
  toasting,
  stage,
  speaker,
];
