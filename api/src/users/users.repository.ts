import type { Database } from "../db.ts";
import type { UsersRepository } from "./users.interface.ts";
import { users } from "./users.model.ts";
import { eq } from "drizzle-orm";

export function createUsersRepository(database: Database): UsersRepository {
  return {
    async create(user) {
      const [created] = await database
        .insert(users)
        .values(user)
        .onConflictDoNothing({ target: users.email })
        .returning({ id: users.id, email: users.email });

      return created ?? null;
    },
    async findByEmail(email) {
      const [found] = await database
        .select({
          id: users.id,
          email: users.email,
          passwordHash: users.passwordHash,
        })
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      return found ?? null;
    },
  };
}
