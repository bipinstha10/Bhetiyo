export const GUEST_SEARCH_PATH = "/guest/:guestToken/search";

export const SELFIE_MAX_BYTES = 10 * 1024 * 1024;
export const MAX_FACE_DISTANCE = 0.5;
export const CONSENT_GIVEN = "true";

export const SEARCH_MESSAGE = {
  consentRequired: "Agree to the face search first",
  selfieMissing: "Take a selfie to search",
  unreadable: "This photo could not be read. Try another one",
  noFace: "No face found. Try again in better light, facing the camera",
  severalFaces: "Only you should be in the selfie. Try again on your own",
  unavailable: "Search is not available right now. Try again in a few minutes",
} as const;
