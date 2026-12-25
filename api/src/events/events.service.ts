import { randomBytes } from "node:crypto";
import { faceDeletionDate } from "../faces/face-retention.ts";
import { eventFolder } from "../photos/photo-keys.ts";
import type { PhotoStorage } from "../photos/photos.interface.ts";
import { GUEST_TOKEN_BYTES } from "./events.constants.ts";
import type {
  Event,
  EventDetails,
  EventsRepository,
} from "./events.interface.ts";

export function createEventsService(
  repository: EventsRepository,
  storage: Pick<PhotoStorage, "deleteFolder">,
) {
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

    async update(
      ownerId: string,
      eventId: string,
      { name, date }: EventDetails,
    ): Promise<Event | null> {
      return repository.update(
        ownerId,
        eventId,
        { name: name.trim(), date },
        faceDeletionDate(date),
      );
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

    async delete(ownerId: string, eventId: string): Promise<boolean> {
      if (!(await repository.findOwned(ownerId, eventId))) {
        return false;
      }

      // Files go first, so if that fails the event is still listed and can be
      // deleted again. The second pass catches files saved in the meantime.
      await storage.deleteFolder(eventFolder(eventId));
      await repository.delete(ownerId, eventId);
      await storage.deleteFolder(eventFolder(eventId));

      return true;
    },

    async getByGuestToken(guestToken: string): Promise<Event | null> {
      return repository.findByGuestToken(guestToken);
    },
  };
}

export type EventsService = ReturnType<typeof createEventsService>;
