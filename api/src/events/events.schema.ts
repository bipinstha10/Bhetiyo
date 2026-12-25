import {
  EVENT_NAME_MAX_LENGTH,
  GUEST_TOKEN_MAX_LENGTH,
} from "./events.constants.ts";

const eventDetailsBody = {
  type: "object",
  required: ["name", "date"],
  additionalProperties: false,
  properties: {
    name: {
      type: "string",
      pattern: "\\S",
      maxLength: EVENT_NAME_MAX_LENGTH,
    },
    date: { type: "string", format: "date" },
  },
} as const;

export const createEventSchema = { body: eventDetailsBody } as const;

export interface EventParams {
  eventId: string;
}

export const eventParamsSchema = {
  params: {
    type: "object",
    required: ["eventId"],
    properties: {
      eventId: { type: "string", format: "uuid" },
    },
  },
} as const;

export const updateEventSchema = {
  ...eventParamsSchema,
  body: eventDetailsBody,
} as const;

export interface GuestParams {
  guestToken: string;
}

export const guestParamsSchema = {
  params: {
    type: "object",
    required: ["guestToken"],
    properties: {
      guestToken: { type: "string", maxLength: GUEST_TOKEN_MAX_LENGTH },
    },
  },
} as const;
