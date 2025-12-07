import { sql } from "drizzle-orm";
import { text, integer, sqliteTable, real } from "drizzle-orm/sqlite-core";

// Users table
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  username: text("username").notNull(),
  country: text("country"),
  language: text("language").default("en"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// Listings table (거래 글)
export const listings = sqliteTable("listings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  originalText: text("original_text"), // Original Korean text
  translatedText: text("translated_text"), // AI translated text
  price: real("price").notNull(),
  currency: text("currency").notNull().default("KRW"),
  category: text("category").notNull(), // photocard, album, merchandise, ticket
  artistName: text("artist_name"),
  itemCondition: text("item_condition"), // new, like_new, good, fair
  status: text("status").notNull().default("active"), // active, sold, deleted
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// Images table
export const images = sqliteTable("images", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  listingId: integer("listing_id")
    .notNull()
    .references(() => listings.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  metadata: text("metadata"), // JSON string with EXIF data, upload time, etc.
  imageHash: text("image_hash"), // Perceptual hash for duplicate detection
  order: integer("order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// Fraud Analysis table (AI 분석 결과)
export const fraudAnalysis = sqliteTable("fraud_analysis", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  listingId: integer("listing_id")
    .notNull()
    .references(() => listings.id, { onDelete: "cascade" }),
  riskScore: real("risk_score").notNull(), // 0-100, higher = more risky
  riskLevel: text("risk_level").notNull(), // low, medium, high, critical

  // Analysis flags
  suspiciousText: integer("suspicious_text", { mode: "boolean" }).default(false),
  suspiciousImages: integer("suspicious_images", { mode: "boolean" }).default(false),
  duplicateImages: integer("duplicate_images", { mode: "boolean" }).default(false),
  unrealisticPrice: integer("unrealistic_price", { mode: "boolean" }).default(false),
  newSellerAccount: integer("new_seller_account", { mode: "boolean" }).default(false),

  // AI analysis details
  textAnalysis: text("text_analysis"), // JSON: AI findings from text
  imageAnalysis: text("image_analysis"), // JSON: AI findings from images
  priceAnalysis: text("price_analysis"), // JSON: price comparison with market

  // Recommendations
  recommendations: text("recommendations"), // JSON: AI recommendations

  analyzedAt: integer("analyzed_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// Fraud Reports table (사용자 신고)
export const fraudReports = sqliteTable("fraud_reports", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  listingId: integer("listing_id")
    .notNull()
    .references(() => listings.id, { onDelete: "cascade" }),
  reporterId: integer("reporter_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  reason: text("reason").notNull(), // scam, fake_item, misleading, duplicate, other
  description: text("description"),
  evidence: text("evidence"), // JSON: URLs to screenshots, messages, etc.
  status: text("status").notNull().default("pending"), // pending, reviewed, resolved, dismissed
  reviewedBy: integer("reviewed_by").references(() => users.id),
  reviewNotes: text("review_notes"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  reviewedAt: integer("reviewed_at", { mode: "timestamp" }),
});

// Seller Reputation table
export const sellerReputation = sqliteTable("seller_reputation", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  totalListings: integer("total_listings").notNull().default(0),
  successfulSales: integer("successful_sales").notNull().default(0),
  fraudReportsCount: integer("fraud_reports_count").notNull().default(0),
  averageRiskScore: real("average_risk_score").default(0),
  reputationScore: real("reputation_score").notNull().default(50), // 0-100
  trustLevel: text("trust_level").notNull().default("unknown"), // verified, trusted, normal, suspicious, banned
  accountAge: integer("account_age"), // Days since registration
  lastActiveAt: integer("last_active_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// Price History table (시세 추적)
export const priceHistory = sqliteTable("price_history", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  artistName: text("artist_name").notNull(),
  itemType: text("item_type").notNull(), // photocard, album, etc.
  itemName: text("item_name").notNull(),
  price: real("price").notNull(),
  currency: text("currency").notNull().default("KRW"),
  condition: text("condition"),
  soldAt: integer("sold_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  source: text("source"), // platform where it was sold
});
