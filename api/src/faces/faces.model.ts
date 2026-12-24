import {
  date,
  index,
  pgTable,
  timestamp,
  uuid,
  vector,
} from "drizzle-orm/pg-core";
import { events } from "../events/events.model.ts";
import { photos } from "../photos/photos.model.ts";
import { FACE_EMBEDDING_SIZE } from "./faces.constants.ts";

export const faces = pgTable(
  "faces",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),

    photoId: uuid("photo_id")
      .notNull()
      .references(() => photos.id, { onDelete: "cascade" }),

    embedding: vector("embedding", {
      dimensions: FACE_EMBEDDING_SIZE,
    }).notNull(),

    deleteAfter: date("delete_after").notNull(),

    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("faces_event_id_idx").on(table.eventId),
    index("faces_photo_id_idx").on(table.photoId),
    index("faces_delete_after_idx").on(table.deleteAfter),
  ],
);
