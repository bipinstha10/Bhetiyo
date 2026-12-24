import { sql } from "drizzle-orm";
import type { Database } from "../db.ts";
import type { HealthRepository } from "./health.interface.ts";

export function createHealthRepository(database: Database): HealthRepository {
  return {
    async ping() {
      await database.execute(sql`select 1`);
    },
  };
}
