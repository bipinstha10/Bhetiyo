import { fileURLToPath } from "node:url";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db, pool } from "./db.ts";

const MIGRATIONS_DIR = fileURLToPath(new URL("../drizzle", import.meta.url));

try {
  await migrate(db, { migrationsFolder: MIGRATIONS_DIR });
  console.log("Database is up to date");
} finally {
  await pool.end();
}
