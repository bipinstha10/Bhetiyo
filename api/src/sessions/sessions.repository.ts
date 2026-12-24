import type { Database } from "../db.ts";
import type { SessionsRepository } from "./sessions.interface.ts";
import { sessions } from "./sessions.model.ts";
import { and, eq, gt, lte, sql } from "drizzle-orm";
import { users } from "../users/users.model.ts";

export function createSessionsRepository(
  database: Database,
): SessionsRepository {
  return {
    async create(session) {
      await database.insert(sessions).values(session);
    },
    async findUser(tokenHash) {
      const [found] = await database
        .select({ id: users.id, email: users.email })
        .from(sessions)
        .innerJoin(users, eq(sessions.userId, users.id))
        .where(
          and(
            eq(sessions.tokenHash, tokenHash),
            gt(sessions.expiresAt, sql`now()`),
          ),
        )
        .limit(1);

      return found ?? null;
    },

    async delete(tokenHash) {
      await database.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
    },

    async deleteExpired() {
      const result = await database
        .delete(sessions)
        .where(lte(sessions.expiresAt, sql`now()`));

      return result.rowCount ?? 0;
    },
  };
}
