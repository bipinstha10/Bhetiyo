import { eq } from "drizzle-orm";
import type { Database } from "../db.ts";
import { events } from "../events/events.model.ts";
import type { PhotosRepository } from "./photos.interface.ts";
import { photos } from "./photos.model.ts";

export function createPhotosRepository(database: Database): PhotosRepository {
  return {
    async create(photo) {
      const [created] = await database
        .insert(photos)
        .values(photo)
        .onConflictDoNothing({ target: [photos.eventId, photos.sha256] })
        .returning({
          id: photos.id,
          sizeBytes: photos.sizeBytes,
          status: photos.status,
        });

      return created ?? null;
    },

    async find(id) {
      const [found] = await database
        .select({
          id: photos.id,
          eventId: photos.eventId,
          eventDate: events.date,
          status: photos.status,
        })
        .from(photos)
        .innerJoin(events, eq(photos.eventId, events.id))
        .where(eq(photos.id, id))
        .limit(1);

      return found ?? null;
    },

    async listProcessingIds() {
      const rows = await database
        .select({ id: photos.id })
        .from(photos)
        .where(eq(photos.status, "processing"));

      return rows.map((row) => row.id);
    },

    async setStatus(id, status) {
      await database.update(photos).set({ status }).where(eq(photos.id, id));
    },
  };
}
