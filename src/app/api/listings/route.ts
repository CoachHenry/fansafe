import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sellerReputations } from "@/db/schema/users";
import { analyzeFraudRisk } from "@/lib/ai/fraud-detection-service";
import { mapFraudResponseToDb } from "@/lib/api/ai-adapter";
import { withRetry } from "@/lib/api/retry";
import {
  successResponse,
  validationErrorResponse,
  internalErrorResponse,
  serviceUnavailableResponse,
} from "@/lib/api/responses";
import { createListingSchema, listingFilterSchema } from "@/lib/validations/listing";
import { getListings, createListing } from "@/lib/db/queries/listings";
import { createFraudAnalysis } from "@/lib/db/queries/fraudAnalyses";

/**
 * GET /api/listings
 *
 * Get listings with optional filters and pagination
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse query parameters
    const filters = {
      category: searchParams.get("category") || undefined,
      minPrice: searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined,
      maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
      condition: searchParams.get("condition") || undefined,
      artistName: searchParams.get("artistName") || undefined,
      status: searchParams.get("status") || undefined,
      search: searchParams.get("search") || undefined,
    };

    const limit = Math.min(
      Number(searchParams.get("limit")) || 20,
      100 // Max 100
    );
    const offset = Number(searchParams.get("offset")) || 0;

    // Validate filters
    const validatedFilters = listingFilterSchema.parse(filters);

    // Fetch listings from database
    const { listings, total } = await getListings({
      ...validatedFilters,
      limit,
      offset,
    });

    return successResponse({
      listings,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + listings.length < total,
      },
    });
  } catch (error) {
    // Handle validation errors
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }

    // Handle database and other errors
    console.error("Listings GET error:", error);
    return internalErrorResponse(
      error instanceof Error ? error.message : "Internal server error"
    );
  }
}

/**
 * POST /api/listings
 *
 * Create a new listing with automatic fraud detection
 */
export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    const validatedData = createListingSchema.parse(body);

    // Fetch seller reputation if exists
    const [sellerReputation] = await db
      .select()
      .from(sellerReputations)
      .where(eq(sellerReputations.userId, validatedData.userId))
      .limit(1);

    // Create listing
    const listing = await createListing(validatedData);

    // Run fraud detection with retry logic
    let fraudAnalysis;
    try {
      const aiResult = await withRetry(
        () =>
          analyzeFraudRisk({
            description: listing.description,
            price: listing.price,
            currency: listing.currency,
            sellerReputation: sellerReputation || undefined,
            images: listing.images,
          }),
        { maxRetries: 1, delay: 2000 }
      );

      // Map AI response to database format
      const dbData = mapFraudResponseToDb(aiResult);

      // Save fraud analysis
      fraudAnalysis = await createFraudAnalysis({
        listingId: listing.id,
        ...dbData,
      });
    } catch (error) {
      // If fraud detection fails, return 503 but don't rollback listing creation
      return serviceUnavailableResponse(
        error instanceof Error
          ? `Listing created but fraud analysis failed: ${error.message}`
          : "Listing created but fraud analysis temporarily unavailable"
      );
    }

    return successResponse(
      {
        listing,
        fraudAnalysis,
      },
      201 // Created
    );
  } catch (error) {
    // Handle validation errors
    if (error instanceof ZodError) {
      return validationErrorResponse(error);
    }

    // Handle database and other errors
    console.error("Listings POST error:", error);
    return internalErrorResponse(
      error instanceof Error ? error.message : "Internal server error"
    );
  }
}
