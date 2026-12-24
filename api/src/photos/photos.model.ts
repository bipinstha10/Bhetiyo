import {
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { events } from "../events/events.model.ts";

export const photos = pgTable(
  "photos",
  {
    id: uuid("id").primaryKey(),

    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),

    sha256: text("sha256").notNull(),

    sizeBytes: integer("size_bytes").notNull(),

    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("photos_event_id_sha256_unique").on(table.eventId, table.sha256),
  ],
);
