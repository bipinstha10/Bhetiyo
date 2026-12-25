import { and, desc, eq } from "drizzle-orm";
import type { Database } from "../db.ts";
import { faces } from "../faces/faces.model.ts";
import type { EventsRepository } from "./events.interface.ts";
import { events } from "./events.model.ts";

const eventColumns = {
  id: events.id,
  name: events.name,
  date: events.date,
  guestToken: events.guestToken,
};

export function createEventsRepository(database: Database): EventsRepository {
  return {
    async create(event) {
      const [created] = await database
        .insert(events)
        .values(event)
        .returning(eventColumns);

      return created;
    },

    async listByOwner(ownerId) {
      return database
        .select(eventColumns)
        .from(events)
        .where(eq(events.ownerId, ownerId))
        .orderBy(desc(events.date), desc(events.createdAt));
    },

    async findOwned(ownerId, eventId) {
      const [found] = await database
        .select(eventColumns)
        .from(events)
        .where(and(eq(events.id, eventId), eq(events.ownerId, ownerId)))
        .limit(1);

      return found ?? null;
    },

    // Together, so face data never keeps a deletion date from an old event date.
    async update(ownerId, eventId, { name, date }, deleteFacesAfter) {
      return database.transaction(async (transaction) => {
        const [updated] = await transaction
          .update(events)
          .set({ name, date })
          .where(and(eq(events.id, eventId), eq(events.ownerId, ownerId)))
          .returning(eventColumns);

        if (!updated) {
          return null;
        }

        await transaction
          .update(faces)
          .set({ deleteAfter: deleteFacesAfter })
          .where(eq(faces.eventId, eventId));

        return updated;
      });
    },

    async setGuestToken(ownerId, eventId, guestToken) {
      const updated = await database
        .update(events)
        .set({ guestToken })
        .where(and(eq(events.id, eventId), eq(events.ownerId, ownerId)))
        .returning({ id: events.id });

      return updated.length > 0;
    },

    // The database deletes the event's photo records and face data along with it.
    async delete(ownerId, eventId) {
      await database
        .delete(events)
        .where(and(eq(events.id, eventId), eq(events.ownerId, ownerId)));
    },

    async findByGuestToken(guestToken) {
      const [found] = await database
        .select(eventColumns)
        .from(events)
        .where(eq(events.guestToken, guestToken))
        .limit(1);

      return found ?? null;
    },
  };
}
