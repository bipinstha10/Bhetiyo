import { eq } from "drizzle-orm";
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
  };
}
