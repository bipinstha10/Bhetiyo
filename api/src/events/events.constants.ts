export const EVENTS_PATH = "/events";
export const EVENT_PATH = "/events/:eventId";
export const EVENT_GUEST_LINK_PATH = "/events/:eventId/guest-link";
export const GUEST_EVENT_PATH = "/guest/:guestToken";

export const EVENT_NAME_MAX_LENGTH = 120;

export const GUEST_TOKEN_BYTES = 16;
export const GUEST_TOKEN_MAX_LENGTH = 64;

export const EVENT_MESSAGE = {
  notFound: "Event not found",
  guestLinkNotFound: "This link does not work. Ask the photographer for a new one",
} as const;
