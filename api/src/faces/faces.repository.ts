import { and, cosineDistance, eq, gte, lt, lte, min, sql } from "drizzle-orm";
import type { Database } from "../db.ts";
import type { FacesRepository } from "./faces.interface.ts";
import { faces } from "./faces.model.ts";

export function createFacesRepository(database: Database): FacesRepository {
  return {
    // Replacing means a retried photo never ends up with each face twice.
    async replaceForPhoto({ photoId, eventId, deleteAfter, embeddings }) {
      await database.transaction(async (transaction) => {
        await transaction.delete(faces).where(eq(faces.photoId, photoId));

        if (embeddings.length > 0) {
          await transaction.insert(faces).values(
            embeddings.map((embedding) => ({
              photoId,
              eventId,
              deleteAfter,
              embedding,
            })),
          );
        }
      });
    },

    async findPhotoIds(eventId, face, maxDistance) {
      const distance = cosineDistance(faces.embedding, face);
      const matches = await database
        .select({ photoId: faces.photoId })
        .from(faces)
        .where(
          and(
            eq(faces.eventId, eventId),
            gte(faces.deleteAfter, sql`current_date`),
            lte(distance, maxDistance),
          ),
        )
        .groupBy(faces.photoId)
        .orderBy(min(distance));

      return matches.map((match) => match.photoId);
    },

    async deleteExpired() {
      const result = await database
        .delete(faces)
        .where(lt(faces.deleteAfter, sql`current_date`));

      return result.rowCount ?? 0;
    },
  };
}
