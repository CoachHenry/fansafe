import { eq, and, gte, lte, like, desc, count, sql } from "drizzle-orm";
import { db } from "@/db";
import { listings } from "@/db/schema/listings";
import { fraudAnalyses } from "@/db/schema/fraudAnalyses";
import { users, sellerReputations } from "@/db/schema/users";
import type { ListingFilterInput, CreateListingInput, UpdateListingInput } from "@/lib/validations/listing";

// Type for listing with relations
export type ListingWithRelations = typeof listings.$inferSelect & {
  fraudAnalysis?: typeof fraudAnalyses.$inferSelect | null;
  seller?: (typeof users.$inferSelect & {
    reputation?: typeof sellerReputations.$inferSelect | null;
  }) | null;
};

/**
 * Get a single listing by ID with all relations
 */
export async function getListingById(id: number): Promise<ListingWithRelations | null> {
  const result = await db
    .select({
      listing: listings,
      fraudAnalysis: fraudAnalyses,
      seller: users,
      reputation: sellerReputations,
    })
    .from(listings)
    .leftJoin(fraudAnalyses, eq(listings.id, fraudAnalyses.listingId))
    .leftJoin(users, eq(listings.userId, users.id))
    .leftJoin(sellerReputations, eq(users.id, sellerReputations.userId))
    .where(eq(listings.id, id))
    .limit(1);

  if (result.length === 0) {
    return null;
  }

  const row = result[0];
  return {
    ...row.listing,
    fraudAnalysis: row.fraudAnalysis,
    seller: row.seller
      ? {
          ...row.seller,
          reputation: row.reputation,
        }
      : null,
  };
}

/**
 * Get listings with filters and pagination
 */
export async function getListings(
  filters: ListingFilterInput & { limit?: number; offset?: number }
): Promise<{ listings: ListingWithRelations[]; total: number }> {
  const {
    category,
    minPrice,
    maxPrice,
    condition,
    artistName,
    status,
    search,
    limit = 20,
    offset = 0,
  } = filters;

  // Build where conditions
  const conditions = [];

  if (category) {
    conditions.push(eq(listings.category, category));
  }

  if (minPrice !== undefined) {
    conditions.push(gte(listings.price, minPrice));
  }

  if (maxPrice !== undefined) {
    conditions.push(lte(listings.price, maxPrice));
  }

  if (condition) {
    conditions.push(eq(listings.condition, condition));
  }

  if (artistName) {
    conditions.push(eq(listings.artistName, artistName));
  }

  if (status) {
    conditions.push(eq(listings.status, status));
  }

  if (search) {
    conditions.push(
      // Search in title or description
      like(listings.title, `%${search}%`)
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  // Get total count
  const [totalResult] = await db
    .select({ count: count() })
    .from(listings)
    .where(whereClause);

  const total = totalResult?.count ?? 0;

  // Get paginated results with relations
  const results = await db
    .select({
      listing: listings,
      fraudAnalysis: fraudAnalyses,
      seller: users,
      reputation: sellerReputations,
    })
    .from(listings)
    .leftJoin(fraudAnalyses, eq(listings.id, fraudAnalyses.listingId))
    .leftJoin(users, eq(listings.userId, users.id))
    .leftJoin(sellerReputations, eq(users.id, sellerReputations.userId))
    .where(whereClause)
    .orderBy(desc(listings.createdAt))
    .limit(Math.min(limit, 100)) // Max 100
    .offset(offset);

  const listingsWithRelations: ListingWithRelations[] = results.map((row) => ({
    ...row.listing,
    fraudAnalysis: row.fraudAnalysis,
    seller: row.seller
      ? {
          ...row.seller,
          reputation: row.reputation,
        }
      : null,
  }));

  return {
    listings: listingsWithRelations,
    total,
  };
}

/**
 * Create a new listing
 */
export async function createListing(
  data: CreateListingInput
): Promise<typeof listings.$inferSelect> {
  const [listing] = await db.insert(listings).values(data).returning();
  return listing;
}

/**
 * Update a listing
 */
export async function updateListing(
  id: number,
  data: UpdateListingInput
): Promise<typeof listings.$inferSelect | null> {
  const [listing] = await db
    .update(listings)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(listings.id, id))
    .returning();

  return listing ?? null;
}

/**
 * Delete a listing (cascade deletes fraud analyses)
 */
export async function deleteListing(id: number): Promise<boolean> {
  const result = await db.delete(listings).where(eq(listings.id, id));
  return result.rowsAffected > 0;
}

/**
 * Increment view count for a listing
 */
export async function incrementViewCount(id: number): Promise<void> {
  await db
    .update(listings)
    .set({
      viewCount: sql`${listings.viewCount} + 1`,
    })
    .where(eq(listings.id, id));
}
