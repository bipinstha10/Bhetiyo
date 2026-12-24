import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { POSTGRES } from "./config.ts";

export const pool = new Pool({
  host: POSTGRES.host,
  port: POSTGRES.port,
  user: POSTGRES.user,
  password: POSTGRES.password,
  database: POSTGRES.database,
  connectionTimeoutMillis: 2000,
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error.message);
});

export const db = drizzle(pool);

export type Database = typeof db;
