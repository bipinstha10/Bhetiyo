import { defineConfig } from "drizzle-kit";
import { POSTGRES } from "./src/config.ts";

export default defineConfig({
  dialect: "postgresql",

  schema: "./src/**/*.model.ts",

  out: "./drizzle",

  dbCredentials: {
    host: POSTGRES.host,
    port: POSTGRES.port,
    user: POSTGRES.user,
    password: POSTGRES.password,
    database: POSTGRES.database,
    ssl: false,
  },
});
