import { sql } from "drizzle-orm";
import { text, integer, sqliteTable } from "drizzle-orm/sqlite-core";
import { users } from "./users";

export const listings = sqliteTable("listings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  originalText: text("original_text").notNull(),
  translatedText: text("translated_text"),
  category: text("category").notNull(),
  price: integer("price").notNull(),
  currency: text("currency").notNull().default("USD"),
  images: text("images", { mode: "json" }).$type<string[]>().notNull(),
  status: text("status").notNull().default("active"),
  artistName: text("artist_name"),
  itemType: text("item_type").notNull(),
  condition: text("condition").notNull(),
  shippingAvailable: integer("shipping_available", { mode: "boolean" })
    .notNull()
    .default(true),
  location: text("location"),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});
