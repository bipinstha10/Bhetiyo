// Shares of the window height, measured from the top, unless noted.
export const STORY = {
  // A preview slides in once its step has come up this far.
  showAt: 0.88,
  // Pixels the next chapter goes past the top before the one under it is put
  // away. More than its rounded corners, which still show what is behind.
  buriedAfter: 64,
} as const;

// Made-up numbers for the previews.
export const SAMPLE = {
  photos: 240,
  found: 6,
} as const;

export const VIDEO = {
  // The size of each recording, in pixels.
  create: { width: 900, height: 644 },
  venue: { width: 1280, height: 864 },
  upload: { width: 900, height: 912 },
  faces: { width: 900, height: 1064 },
  phone: { width: 540, height: 1000 },
  control: { width: 900, height: 904 },
  deletion: { width: 900, height: 860 },
  // Share of the video that must be on screen before it plays.
  playAt: 0.3,
} as const;
