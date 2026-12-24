import { randomBytes } from "node:crypto";
import { GUEST_TOKEN_BYTES } from "./events.constants.ts";
import type {
  Event,
  EventDetails,
  EventsRepository,
} from "./events.interface.ts";

export function createEventsService(repository: EventsRepository) {
  return {
    async create(
      ownerId: string,
      { name, date }: EventDetails,
    ): Promise<Event> {
      return repository.create({ ownerId, name: name.trim(), date });
    },

    async list(ownerId: string): Promise<Event[]> {
      return repository.listByOwner(ownerId);
    },

    async get(ownerId: string, eventId: string): Promise<Event | null> {
      return repository.findOwned(ownerId, eventId);
    },

    async replaceGuestToken(
      ownerId: string,
      eventId: string,
    ): Promise<string | null> {
      const guestToken = randomBytes(GUEST_TOKEN_BYTES).toString("base64url");
      const replaced = await repository.setGuestToken(
        ownerId,
        eventId,
        guestToken,
      );

      return replaced ? guestToken : null;
    },

    async getByGuestToken(guestToken: string): Promise<Event | null> {
      return repository.findByGuestToken(guestToken);
    },
  };
}

export type EventsService = ReturnType<typeof createEventsService>;
