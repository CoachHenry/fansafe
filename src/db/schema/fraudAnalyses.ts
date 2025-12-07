import { sql } from "drizzle-orm";
import { text, integer, sqliteTable } from "drizzle-orm/sqlite-core";
import { listings } from "./listings";

export const fraudAnalyses = sqliteTable("fraud_analyses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  listingId: integer("listing_id")
    .notNull()
    .references(() => listings.id, { onDelete: "cascade" }),
  riskScore: integer("risk_score").notNull(),
  riskLevel: text("risk_level").notNull(),
  aiAnalysis: text("ai_analysis", { mode: "json" })
    .$type<{
      textAnalysis: string;
      imageAnalysis: string;
      priceAnalysis: string;
      sellerAnalysis: string;
    }>()
    .notNull(),
  detectedFlags: text("detected_flags", { mode: "json" })
    .$type<string[]>()
    .notNull(),
  recommendations: text("recommendations", { mode: "json" })
    .$type<string[]>()
    .notNull(),
  isPriceSuspicious: integer("is_price_suspicious", { mode: "boolean" })
    .notNull()
    .default(false),
  isImageSuspicious: integer("is_image_suspicious", { mode: "boolean" })
    .notNull()
    .default(false),
  isTextSuspicious: integer("is_text_suspicious", { mode: "boolean" })
    .notNull()
    .default(false),
  estimatedMarketPrice: integer("estimated_market_price"),
  priceDeviation: integer("price_deviation"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});
