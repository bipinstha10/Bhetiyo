// How far a photo lags behind the page as it scrolls.
export const PARALLAX = { backdrop: 0.2, frame: 0.1 } as const;

export const OPENING_SEEN_KEY = "landing-opening-seen";

// Times are in seconds and turns in radians.
export const RING = {
  // Photos still missing after this are left to appear when they arrive.
  longestWait: 2.5,
  dropAt: 0.1,
  dropEvery: 0.12,
  dropTime: 0.3,
  openAt: 1.6,
  openTime: 1.2,
  // How far the photos swing round while the pile opens.
  openTurn: 0.9,
  turnPerSecond: 0.07,
  turnPerPixel: 0.0016,
  // Share of the remaining scroll that the ring catches up with each second.
  scrollCatchUp: 6,
  // Lower, so that turning backwards feels heavier than turning forwards.
  scrollCatchUpBack: 2,
  // Scrolling up when already at the top pushes the ring back like a spring.
  pushPerPixel: 0.01,
  // The furthest the ring gives way. Each push does less on the way there.
  pushLimit: 1.1,
  // How hard the spring pulls the ring round again, and how much it is slowed.
  springPull: 2.6,
  springDrag: 2.8,
  // Some browsers report the wheel in lines instead of pixels.
  wheelLinePixels: 40,
  // The size of the ring, as a share of the opening screen.
  wide: { x: 0.37, y: 0.34, maxX: 580 },
  narrow: { x: 0.46, y: 0.35, maxX: 360 },
  narrowBelow: 768,
  // Degrees each photo leans, repeated around the ring.
  tilts: [-5, 3, -2, 6, -4, 2, -6, 4, -3],
} as const;

// Felt as each photo lands on the pile.
export const VIBRATION = {
  // In seconds. It must be over before the next photo lands.
  shakeTime: 0.11,
  swings: 2,
  // In pixels. The last photo lands hardest.
  distance: 6,
  lastDistance: 10,
  // How long the phone itself vibrates, in milliseconds.
  pulse: 20,
  lastPulse: 50,
} as const;

// In seconds. A click must be over before the next photo lands.
export const SHUTTER = {
  clickLength: 0.12,
  fadeLength: 0.02,
  volume: 0.5,
  // The browser never says that it is blocking sound, so stop waiting after this.
  longestWait: 0.6,
} as const;
