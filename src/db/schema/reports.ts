import { sql } from "drizzle-orm";
import { text, integer, sqliteTable } from "drizzle-orm/sqlite-core";
import { users } from "./users";
import { listings } from "./listings";

export const userReports = sqliteTable("user_reports", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  reporterId: integer("reporter_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  listingId: integer("listing_id").references(() => listings.id, {
    onDelete: "cascade",
  }),
  reportedUserId: integer("reported_user_id").references(() => users.id, {
    onDelete: "cascade",
  }),
  reason: text("reason").notNull(),
  description: text("description").notNull(),
  evidence: text("evidence", { mode: "json" }).$type<string[]>(),
  status: text("status").notNull().default("pending"),
  reviewedBy: integer("reviewed_by").references(() => users.id),
  reviewedAt: integer("reviewed_at", { mode: "timestamp" }),
  resolution: text("resolution"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});
