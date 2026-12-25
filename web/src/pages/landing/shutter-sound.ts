import { SHUTTER } from "./landing.constants.ts";
// From https://www.myinstants.com/en/instant/zvuk-fotoapparata-61186/
// The page gives no licence, so clear or replace this before going live.
import cameraSound from "./sounds/camera.mp3";

export interface ShutterSound {
  click: (isLast: boolean) => void;
  // Settles when the sound can play, or when it is clear that it will not.
  ready: () => Promise<void>;
  close: () => void;
}

export function createShutterSound(): ShutterSound {
  const context = new AudioContext();
  let recording: AudioBuffer | null = null;

  async function load() {
    const response = await fetch(cameraSound);
    recording = await context.decodeAudioData(await response.arrayBuffer());
  }

  // The opening works just as well without sound.
  const loading = load().catch(() => {});

  return {
    // The recording is a click followed by the film winding on. Only the last
    // photo gets all of it, or the clicks would blur together.
    click(isLast) {
      // Browsers keep sound off until the visitor has clicked something. Clicks
      // started now would all play together later, so leave them out.
      if (context.state !== "running" || !recording) {
        return;
      }

      const source = context.createBufferSource();
      const volume = context.createGain();
      const end = context.currentTime + SHUTTER.clickLength;
      source.buffer = recording;
      volume.gain.value = SHUTTER.volume;
      source.connect(volume).connect(context.destination);
      source.start();

      if (!isLast) {
        volume.gain.setValueAtTime(SHUTTER.volume, end - SHUTTER.fadeLength);
        volume.gain.linearRampToValueAtTime(0, end);
        source.stop(end);
      }
    },
    async ready() {
      const giveUp = new Promise((resolve) =>
        setTimeout(resolve, SHUTTER.longestWait * 1000),
      );
      const canPlay = Promise.all([context.resume(), loading]).catch(() => {});
      await Promise.race([canPlay, giveUp]);
    },
    close: () => void context.close(),
  };
}
