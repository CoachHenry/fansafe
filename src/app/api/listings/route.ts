import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { successResponse, validationErrorResponse, internalErrorResponse } from "@/lib/api/responses";
import { listingFilterSchema } from "@/lib/validations/listing";
import { getListings } from "@/lib/db/queries/listings";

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
