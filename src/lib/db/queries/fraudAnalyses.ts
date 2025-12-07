import { eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { fraudAnalyses } from "@/db/schema/fraudAnalyses";
import type { CreateFraudAnalysisInput } from "@/lib/validations/fraudAnalysis";

/**
 * Create a new fraud analysis
 */
export async function createFraudAnalysis(
  data: CreateFraudAnalysisInput
): Promise<typeof fraudAnalyses.$inferSelect> {
  const [analysis] = await db.insert(fraudAnalyses).values(data).returning();
  return analysis;
}

/**
 * Get fraud analysis by listing ID (most recent)
 */
export async function getFraudAnalysisByListingId(
  listingId: number
): Promise<typeof fraudAnalyses.$inferSelect | null> {
  const [analysis] = await db
    .select()
    .from(fraudAnalyses)
    .where(eq(fraudAnalyses.listingId, listingId))
    .orderBy(desc(fraudAnalyses.createdAt))
    .limit(1);

  return analysis ?? null;
}

/**
 * Get all fraud analyses for a listing (history)
 */
export async function getFraudAnalysisHistory(
  listingId: number
): Promise<(typeof fraudAnalyses.$inferSelect)[]> {
  return db
    .select()
    .from(fraudAnalyses)
    .where(eq(fraudAnalyses.listingId, listingId))
    .orderBy(desc(fraudAnalyses.createdAt));
}
